import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error, data: { user } } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error && user) {
      // Recovery (Reset Password) flow
      if (next.includes('reset-password')) {
        return NextResponse.redirect(`${origin}${next}`);
      }

      // Standard Auth flow - Check if profile exists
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

  // Handle errors
  return NextResponse.redirect(`${origin}/login?error=AUTH_EXCHANGE_FAILED`);
}
