import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://fusaluaijahmxnfhrtsa.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseKey) {
  console.error("Missing SUPABASE_SERVICE_ROLE_KEY. Run with: node --env-file=.env.local scripts/confirm-user.mjs");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function main() {
  const email = 'testuser@gmail.com';
  const password = 'Password123!';
  const fullName = 'Test Student';

  console.log(`Checking if user ${email} exists...`);
  
  // Try to find user
  const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    console.error('Error listing users:', listError);
    return;
  }

  let user = users.find(u => u.email === email);

  if (!user) {
    console.log(`User not found. Creating user ${email}...`);
    const { data: { user: newUser }, error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName }
    });

    if (createError) {
      console.error('Error creating user:', createError);
      return;
    }
    user = newUser;
    console.log('User created successfully:', user.id);
  } else {
    console.log(`User exists with ID ${user.id}. Confirming email and updating password...`);
    const { data: { user: updatedUser }, error: updateError } = await supabase.auth.admin.updateUserById(
      user.id,
      {
        email_confirm: true,
        password: password
      }
    );

    if (updateError) {
      console.error('Error updating user:', updateError);
      return;
    }
    console.log('User confirmed successfully.');
  }

  // Also make sure their profile is clean
  console.log('Checking profile in database...');
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError) {
    console.log('Profile not found, trigger might take a second or we need to insert it manually.', profileError.message);
    const { error: insertError } = await supabase.from('profiles').insert({
      id: user.id,
      email: email,
      full_name: fullName,
      role: 'student',
      onboarding_complete: false
    });
    if (insertError) {
      console.error('Error inserting profile:', insertError);
    } else {
      console.log('Inserted profile manually.');
    }
  } else {
    console.log('Profile exists:', profile);
    // Reset onboarding so we can test it
    const { error: resetError } = await supabase
      .from('profiles')
      .update({ onboarding_complete: false, role: 'student' })
      .eq('id', user.id);
    if (resetError) {
      console.error('Error resetting profile onboarding status:', resetError);
    } else {
      console.log('Profile onboarding status reset to false for testing.');
    }
  }
}

main().catch(console.error);
