# 🎓 KIET Email Access Restriction Guide (@kiet.edu)

This document contains complete documentation and instructions for restricting all user authentications (Email/Password, Google OAuth, and GitHub OAuth) strictly to official `@kiet.edu` email addresses.

---

## 📌 1. Supabase SQL Editor Script

Run the following SQL snippet in your **Supabase Dashboard → SQL Editor**. This creates a database-level trigger that blocks user account creation if the email does not end with `@kiet.edu`.

```sql
-- ============================================================
-- Enforce @kiet.edu Email Domain Restriction Trigger
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- Verify if email ends with @kiet.edu (case-insensitive)
  IF new.email IS NULL OR lower(new.email) NOT LIKE '%@kiet.edu' THEN
    RAISE EXCEPTION 'Access restricted: Only official @kiet.edu email addresses are allowed.';
  END IF;

  -- Create profile entry for authorized user
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$;

-- Re-apply trigger to auth.users table
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
```

---

## 🛡️ 2. Application Architecture Overview

### A. Client-Side Validation (`app/login/page.tsx` & `app/signup/page.tsx`)
- Form submissions check `email.toLowerCase().trim().endsWith('@kiet.edu')`.
- Displays a clear alert banner: `🎓 Restricted Access: Only official @kiet.edu emails allowed.`
- Updates input placeholders to `student@kiet.edu`.

### B. Auth Context Provider (`lib/context/UserContext.tsx`)
- Pre-evaluates domain prior to triggering Supabase `signInWithPassword` or `signUp`.
- Google OAuth includes parameter `queryParams: { hd: 'kiet.edu' }`, which configures Google's OAuth consent prompt to restrict Google account selection strictly to `@kiet.edu` organization emails.

```typescript
const signInWithOAuth = async (provider: 'google' | 'github') => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: provider === 'google' ? { hd: 'kiet.edu' } : undefined,
    },
  });
  if (error) return { error: error.message };
  return { error: null };
};
```

### C. Server OAuth Callback & Auto-Purge (`app/auth/callback/route.ts`)
- Intercepts incoming OAuth redirects from Google/GitHub.
- If a non-`@kiet.edu` email authenticates, the server uses `createServiceClient()` (`SUPABASE_SERVICE_ROLE_KEY`) to immediately **purge/delete** the user account from Supabase Auth (`admin.deleteUser`).
- Revokes session cookies and redirects the browser to `/login?error=restricted_domain`.

### D. Edge Middleware Protection (`middleware.ts`)
- Checks every active session.
- If an existing session is associated with a non-`@kiet.edu` email, it immediately revokes session cookies and redirects to the login screen.

---

## 📋 3. Summary of Files Updated

| File Path | Description |
| :--- | :--- |
| `supabase_setup.sql` | Added `@kiet.edu` validation check inside PL/pgSQL trigger `handle_new_user()`. |
| `lib/context/UserContext.tsx` | Enforced `@kiet.edu` domain check in `signIn`, `signUp`, and added `hd: 'kiet.edu'` Google OAuth parameter. |
| `app/login/page.tsx` | Added domain check on login, updated placeholder to `student@kiet.edu`, added restriction badge & URL query error handling. |
| `app/signup/page.tsx` | Added domain check on signup, updated placeholder to `student@kiet.edu`, added restriction badge. |
| `app/auth/callback/route.ts` | Added service-role auto-deletion of non-`@kiet.edu` OAuth accounts on callback. |
| `middleware.ts` | Added domain verification check to force logout non-`@kiet.edu` active sessions. |
| `.env.local` | Created local environment variable config linking Supabase project keys. |
