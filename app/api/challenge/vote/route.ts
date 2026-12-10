import { NextResponse } from 'next/server';
import { cookies, headers } from 'next/headers';
import { checkBotId } from 'botid/server';
import { dbReady, toggleVote } from '@/lib/challengeDb';
import { isHuman } from '@/lib/turnstile';
import { CHALLENGES, isOpen } from '@/lib/challenges';

// Layers against vote scripts: real browser (BotID), Bangladesh IP, one vote per browser cookie and per IP, rate caps in the database.
// ponytail: no login. Add Google sign in to vote if scripts get past this.
export async function POST(req: Request) {
  if (!dbReady) return NextResponse.json({ error: 'Voting is not open yet.' }, { status: 503 });
  // ponytail: one challenge today; look up the entry's challenge when a second one opens
  if (!CHALLENGES.some((c) => isOpen(c))) return NextResponse.json({ error: 'Voting has closed. Results on 15 December.' }, { status: 403 });
  const { entry } = await req.json().catch(() => ({}));
  if (typeof entry !== 'string' || !/^[0-9a-f-]{36}$/.test(entry)) return NextResponse.json({ error: 'Invalid entry' }, { status: 400 });

  const h = await headers();
  // Vercel sets this header itself, so a client can't fake it. Missing off Vercel (local dev), where we let it through.
  const country = h.get('x-vercel-ip-country') || '';
  if (process.env.VERCEL && country !== 'BD') return NextResponse.json({ error: 'Voting is open in Bangladesh only. Turn off your VPN and try again.' }, { status: 403 });
  if ((await checkBotId({ advancedOptions: { checkLevel: 'basic' } })).isBot) return NextResponse.json({ error: 'Couldn’t verify your browser. Refresh the page and try again.' }, { status: 403 });

  const jar = await cookies();
  if (!isHuman(jar.get('ch_human')?.value)) return NextResponse.json({ error: 'Quick check needed.', human: true }, { status: 403 });
  let voter = jar.get('ch_voter')?.value;
  const fresh = !voter || !/^[0-9a-f-]{36}$/.test(voter);
  if (fresh) voter = crypto.randomUUID();
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';

  try {
    const r = await toggleVote(entry, voter!, ip, country);
    if (r.error === 'limit') return NextResponse.json({ error: 'You already voted for this project.' }, { status: 429 });
    if (r.error === 'busy') return NextResponse.json({ error: 'Lots of votes right now. Try again in a minute.' }, { status: 429 });
    if (r.error === 'paused') return NextResponse.json({ error: 'Voting for this project is suspended while we review it.' }, { status: 403 });
    if (r.error) return NextResponse.json({ error: 'Entry not found' }, { status: 404 });
    const res = NextResponse.json(r);
    if (fresh) res.cookies.set('ch_voter', voter!, { httpOnly: true, sameSite: 'lax', secure: true, path: '/', maxAge: 60 * 60 * 24 * 365 });
    return res;
  } catch (e) {
    console.error('vote failed', e);
    return NextResponse.json({ error: 'Couldn’t save your vote. Try again.' }, { status: 502 });
  }
}
