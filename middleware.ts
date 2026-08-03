import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/** Routes that require specific roles */
const ADMIN_ROUTES = ['/admin'];
const SUPER_ADMIN_ROUTES = ['/super-admin'];
const PROTECTED_ROUTES = ['/dashboard', '/practice', '/quiz', '/store', '/community', '/journey', '/rewards', '/skill-tree', '/ai-coach', '/resume', '/notifications', '/profile'];
const AUTH_ROUTES = ['/login', '/signup'];

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh the session
  const { data: { user } } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Helper: redirect to URL while preserving Supabase cookies
  const redirectTo = (url: string) => {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = url;
    const response = NextResponse.redirect(redirectUrl);
    
    // Crucial: copy over any cookies set by Supabase (like clearing an expired session)
    supabaseResponse.cookies.getAll().forEach(cookie => {
      response.cookies.set(cookie.name, cookie.value, {
        domain: cookie.domain,
        path: cookie.path,
        expires: cookie.expires,
        httpOnly: cookie.httpOnly,
        maxAge: cookie.maxAge,
        sameSite: cookie.sameSite,
        secure: cookie.secure,
      });
    });
    
    return response;
  };

  // Domain restriction check for authenticated users
  if (user && user.email && !user.email.toLowerCase().trim().endsWith('@kiet.edu')) {
    await supabase.auth.signOut();
    return redirectTo('/login?error=restricted_domain');
  }

  // If user is not logged in and trying to access protected routes
  const isProtectedRoute = [...PROTECTED_ROUTES, ...ADMIN_ROUTES, ...SUPER_ADMIN_ROUTES]
    .some(route => pathname.startsWith(route));

  if (!user && isProtectedRoute) {
    return redirectTo('/login');
  }

  // If user is logged in and trying to access auth routes, redirect to dashboard
  if (user && AUTH_ROUTES.some(route => pathname.startsWith(route))) {
    return redirectTo('/dashboard');
  }

  // Role-based routing for admin routes
  if (user && (ADMIN_ROUTES.some(r => pathname.startsWith(r)) || SUPER_ADMIN_ROUTES.some(r => pathname.startsWith(r)))) {
    // Get the user's role from profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (SUPER_ADMIN_ROUTES.some(r => pathname.startsWith(r)) && profile?.role !== 'super_admin') {
      return redirectTo('/dashboard');
    }
    if (ADMIN_ROUTES.some(r => pathname.startsWith(r)) && !['admin', 'super_admin'].includes(profile?.role ?? '')) {
      return redirectTo('/dashboard');
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
