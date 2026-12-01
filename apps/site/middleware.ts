import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const LANDING_HOST_PATTERN =
  /^(sunseekers-offer|sunseekers-leads|offer\.|offers\.|go\.|promo\.|landing\.|book\.)/i;

export function middleware(request: NextRequest) {
  const rawHost =
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    '';
  const hostname = rawHost.split(':')[0].toLowerCase();

  if (!LANDING_HOST_PATTERN.test(hostname)) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  // Allow Next internals, static assets, and explicit /campaign routes untouched
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/campaign') ||
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    /\.(png|jpg|jpeg|webp|svg|ico|css|js|woff2?)$/i.test(pathname)
  ) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = pathname === '/' ? '/campaign' : `/campaign${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
