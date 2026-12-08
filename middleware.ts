import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { BN_PATHS } from './lib/langPaths';

const YEAR = 60 * 60 * 24 * 365;
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|preview|lighthouse/i;

/** Visitors in Bangladesh land on the Bangla twin the first time. Once someone picks a language in the footer
 *  (lang cookie), we never redirect again. Crawlers are never redirected, hreflang tells Google about both versions. */
function bangladeshDefault(request: NextRequest, local: boolean) {
  const p = request.nextUrl.pathname;
  if (!(BN_PATHS.includes(p) || p.startsWith('/promotion/') || p.startsWith('/compare/')) || request.cookies.has('lang')) return null;
  if (BOT.test(request.headers.get('user-agent') ?? '')) return null;
  // Vercel adds the visitor's country; locally you can test with ?country=BD
  const country = request.headers.get('x-vercel-ip-country') ?? (local ? request.nextUrl.searchParams.get('country') : null);
  if (country !== 'BD') return null;
  const url = request.nextUrl.clone();
  url.pathname = p === '/' ? '/bn' : `/bn${p}`;
  url.searchParams.delete('country');
  const res = NextResponse.redirect(url, 307);
  res.cookies.set('lang', 'bn', { path: '/', maxAge: YEAR, sameSite: 'lax' });
  return res;
}

const BLOG_HOST = 'blogs.arohon.co';
const MAIN_HOST = 'arohon.co';

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') ?? '';
  const pathname = request.nextUrl.pathname;

  // Local dev: no redirects/rewrites — blog at /blog and /blog/[slug]
  const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1');
  if (isLocal) {
    return bangladeshDefault(request, true) ?? NextResponse.next();
  }

  // Retired blog subdomain: every URL moves to arohon.co/blog for good
  if (host === BLOG_HOST || host === `www.${BLOG_HOST}`) {
    // pages opened before the move still load their assets from here
    if (pathname.startsWith('/_next') || pathname.startsWith('/api') || pathname.startsWith('/icon')) return NextResponse.next();
    const to = pathname === '/sitemap.xml' || pathname === '/robots.txt' ? pathname : pathname === '/' ? '/blog' : /^\/[^/.]+\/?$/.test(pathname) && pathname !== '/blog' ? `/blog${pathname.replace(/\/$/, '')}` : pathname;
    return NextResponse.redirect(`https://${MAIN_HOST}${to}${request.nextUrl.search}`, 308);
  }

  if (host === MAIN_HOST || host === `www.${MAIN_HOST}`) {
    const geo = bangladeshDefault(request, false);
    if (geo) return geo;
  }

  return NextResponse.next();
}
