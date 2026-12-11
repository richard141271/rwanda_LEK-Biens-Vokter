import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// SPEC §3: Sider som ikke skal være tilgjengelige i Rwanda-utgaven.
// Koden ligger fortsatt, men rutene sperres og sendes til /dashboard.
const HIDDEN_PREFIXES = [
  '/shop', // Nettbutikk
  '/wallet', // Wallet / betaling
  '/honey-exchange', // Honningbørs / aksjer
  '/lei-en-kube', // Lei en kube (grunneier-avtaler)
  '/missions', // Oppdrag / pilot
  '/franchise', // Gründer / franchise
  '/network', // Partnernettverk
  '/kids-beekeeper', // Ikke birøkt
  '/mattilsynet', // Norsk myndighetsside (erstattes av region-modulen)
  '/info', // Markedsføringssider
  '/dashboard/admin/shop', // Butikk-admin
  '/dashboard/missions', // Oppdrag
  '/dashboard/beekeeper/rentals', // Grunneier-avtaler / utleie
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isHidden = HIDDEN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + '/')
  );

  if (isHidden) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Kjør på alle ruter unntatt statiske filer og Next-interne stier.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon.png|icon-192.png|icon-512.png|manifest.json|sw.js|workbox-.*).*)',
  ],
};
