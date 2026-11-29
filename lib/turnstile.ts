import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

// Cloudflare Turnstile. Off until TURNSTILE_SECRET_KEY is set, so the site works before the keys exist.
const secret = process.env.TURNSTILE_SECRET_KEY;
export const turnstileOn = Boolean(secret && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

export async function verifyTurnstile(token: string, ip: string) {
  if (!turnstileOn) return true;
  if (!token) return false;
  const body = new URLSearchParams({ secret: secret!, response: token, remoteip: ip });
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body }).catch(() => null);
  return Boolean(r?.ok && (await r.json().catch(() => ({}))).success);
}

// one solve lasts an hour for voting, so people can vote on several projects without a new check each tap
const sign = (exp: string) => createHmac('sha256', secret!).update(`human|${exp}`).digest('hex').slice(0, 32);
export const humanCookie = () => {
  const exp = String(Date.now() + 60 * 60 * 1000);
  return `${exp}.${sign(exp)}`;
};
export function isHuman(v?: string) {
  if (!turnstileOn) return true;
  const [exp, mac] = (v || '').split('.');
  if (!exp || !mac || +exp < Date.now()) return false;
  const a = Buffer.from(mac), b = Buffer.from(sign(exp));
  return a.length === b.length && timingSafeEqual(a, b);
}
