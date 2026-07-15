import { supabase } from './supabaseClient'

// Sign up with email + password, stashing the business profile fields
// as user metadata. If email confirmation is required, there's no
// active session yet — so we can't write to `businesses` right now.
// The metadata rides along and gets turned into a real business row
// the first time this user successfully logs in (see ensureBusinessProfile).
export async function signUpWithProfile({ email, password, profile }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: profile },
  })
  return { data, error }
}

export async function signInWithEmail(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  return { data, error }
}

// Accepts either an email or a phone number as the login identifier.
export async function signInWithIdentifier(identifier, password) {
  const isEmail = identifier.includes('@')

  if (isEmail) {
    return signInWithEmail(identifier, password)
  }

  // Resolve phone -> email via the public.get_email_by_phone RPC
  const { data: email, error: lookupError } = await supabase.rpc('get_email_by_phone', {
    p_phone: identifier,
  })

  if (lookupError || !email) {
    return { data: null, error: { message: 'No account found with that phone number.' } }
  }

  return signInWithEmail(email, password)
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export async function requestPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  return { error }
}

export async function updatePassword(newPassword) {
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  return { error }
}

// Runs after login. If this user doesn't have a business profile yet
// (first login after email confirmation), create one from the profile
// data they submitted at signup time.
export async function ensureBusinessProfile(user) {
  if (!user) return { error: null }

  const { data: existing, error: fetchError } = await supabase
    .from('businesses')
    .select('id')
    .eq('id', user.id)
    .maybeSingle()

  if (fetchError) return { error: fetchError }
  if (existing) return { error: null } // already set up

  const profile = user.user_metadata
  if (!profile || !profile.brand_name) {
    // No stashed profile data found — nothing we can create automatically.
    return { error: { message: 'No profile data found for this account.' } }
  }

  const { error: insertError } = await supabase.from('businesses').insert({
    id: user.id,
    name: profile.name,
    brand_name: profile.brand_name,
    description: profile.description,
    category_id: profile.category_id,
    location_id: profile.location_id,
    link: profile.link || null,
    phone_whatsapp: profile.phone_whatsapp,
    show_phone: profile.show_phone ?? true,
    email: user.email,
  })

  // 23505 = unique_violation. This happens if two calls race (e.g. React
  // Strict Mode double-invoking effects in dev) and both try to insert the
  // same row — the second one "failing" here actually means setup already
  // succeeded, so treat it as success rather than surfacing an error.
  if (insertError && insertError.code === '23505') {
    return { error: null }
  }

  return { error: insertError }
}
