import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.redirect(new URL('/login', req.url));
  const db = createServerClient(url, key, { cookies: {
    getAll: () => req.cookies.getAll(),
    setAll: list => {
      list.forEach(c => req.cookies.set(c.name, c.value));
      res = NextResponse.next({ request: req });
      list.forEach(c => res.cookies.set(c.name, c.value, c.options));
    },
  } });
  const { data } = await db.auth.getUser();
  return data.user ? res : NextResponse.redirect(new URL('/login', req.url));
}
export const config = { matcher: ['/dashboard/:path*', '/pay/:path*', '/admin/:path*', '/owner/:path*', '/staff/:path*'] };
