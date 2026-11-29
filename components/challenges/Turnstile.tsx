'use client';

import { useEffect, useRef } from 'react';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
type TS = { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void; remove: (id: string) => void };
declare global { interface Window { turnstile?: TS } }

let loading: Promise<void> | null = null;
const load = () =>
  (loading ??= new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => ok();
    s.onerror = fail;
    document.head.appendChild(s);
  }));

/** Cloudflare Turnstile, managed mode. Invisible for most people; shows a checkbox only when Cloudflare is unsure.
 *  Inside a form it adds the cf-turnstile-response field. Renders nothing until the site key is set. */
export function Turnstile({ onToken, resetKey, visible }: { onToken?: (t: string) => void; resetKey?: unknown; visible?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const id = useRef<string>('');
  const cb = useRef(onToken);
  cb.current = onToken;

  useEffect(() => {
    if (!SITE_KEY || !box.current) return;
    let gone = false;
    load().then(() => {
      if (gone || !box.current || !window.turnstile) return;
      id.current = window.turnstile.render(box.current, {
        sitekey: SITE_KEY,
        appearance: visible ? 'always' : 'interaction-only',
        theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
        callback: (t: string) => cb.current?.(t),
        'refresh-expired': 'auto',
      });
    }).catch(() => {});
    return () => {
      gone = true;
      if (id.current) window.turnstile?.remove(id.current);
    };
  }, []);

  // tokens are single use: get a fresh one after each submit attempt
  useEffect(() => {
    if (resetKey && id.current) window.turnstile?.reset(id.current);
  }, [resetKey]);

  return SITE_KEY ? <div ref={box} className={visible ? 'flex min-h-[65px] justify-center' : 'mt-5 flex justify-center empty:hidden'} /> : null;
}
