import { createBrowserClient } from '@supabase/ssr';

/**
 * Creates a Supabase client for use in the browser.
 * Using @supabase/ssr ensures that the auth state is correctly 
 * synchronized with the server via cookies.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// For cases where a singleton is needed in non-SSR hooks
export const supabase = createClient();
