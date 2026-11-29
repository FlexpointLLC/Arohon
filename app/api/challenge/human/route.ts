import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { humanCookie, turnstileOn, verifyTurnstile } from '@/lib/turnstile';

// trades a Turnstile token for a signed cookie the vote route checks
export async function POST(req: Request) {
  if (!turnstileOn) return NextResponse.json({ ok: true });
  const { token } = await req.json().catch(() => ({}));
  const ip = ((await headers()).get('x-forwarded-for') || '').split(',')[0].trim();
  if (!(await verifyTurnstile(String(token || ''), ip))) return NextResponse.json({ error: 'Verification failed' }, { status: 403 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set('ch_human', humanCookie(), { httpOnly: true, sameSite: 'lax', secure: true, path: '/', maxAge: 60 * 60 });
  return res;
}
