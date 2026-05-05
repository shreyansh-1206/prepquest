import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  // if "next" is in search params, use it as the redirection URL
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error, data: { user } } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && user) {
      // Check if profile exists, if not, create it
      const { data: profile } = await supabase.from('profiles').select('role, onboarding_complete').eq('id', user.id).single();
      
      if (!profile) {
        await supabase.from('profiles').insert({
          id: user.id,
          email: user.email,
          role: 'student',
          onboarding_complete: false
        });
        return NextResponse.redirect(`${origin}/onboarding`);
      }

      const isServiceActionRedirect = next === '/onboarding' || !profile.onboarding_complete;
      if (isServiceActionRedirect) {
        return NextResponse.redirect(`${origin}/onboarding`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}
