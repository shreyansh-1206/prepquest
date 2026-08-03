import { createClient, createServiceClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || origin;

  if (code) {
    const supabase = await createClient();
    const { error, data: { user } } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && user) {
      if (!user.email || !user.email.toLowerCase().trim().endsWith('@kiet.edu')) {
        try {
          const serviceSupabase = await createServiceClient();
          await serviceSupabase.auth.admin.deleteUser(user.id);
        } catch (e) {
          console.error('Error deleting unauthorized domain user:', e);
        }
        await supabase.auth.signOut();
        return NextResponse.redirect(`${siteUrl}/login?error=restricted_domain`);
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role, onboarding_complete')
        .eq('id', user.id)
        .single();

      if (!profile) {
        await supabase.from('profiles').insert({
          id: user.id,
          email: user.email,
          role: 'student',
          onboarding_complete: false,
        });
        return NextResponse.redirect(`${siteUrl}/onboarding`);
      }

      const shouldOnboard = next === '/onboarding' || !profile.onboarding_complete;
      if (shouldOnboard) {
        return NextResponse.redirect(`${siteUrl}/onboarding`);
      }

      // Role-based default redirect
      if (profile.role === 'super_admin') return NextResponse.redirect(`${siteUrl}/super-admin`);
      if (profile.role === 'admin') return NextResponse.redirect(`${siteUrl}/admin`);
      return NextResponse.redirect(`${siteUrl}${next}`);
    }
  }

  return NextResponse.redirect(`${siteUrl}/auth/auth-code-error`);
}
