import { supabase } from './supabaseClient'

const PROFILE_SELECT = `
  id,
  name,
  brand_name,
  description,
  link,
  phone_whatsapp,
  email,
  is_published,
  created_at,
  categories ( id, name_en, name_ar ),
  locations ( id, name_en, name_ar )
`

export async function getBusinessById(id) {
  const { data, error } = await supabase
    .from('businesses')
    .select(PROFILE_SELECT)
    .eq('id', id)
    .maybeSingle()

  return { data, error }
}

export async function listPublishedBusinesses() {
  const { data, error } = await supabase
    .from('businesses')
    .select(PROFILE_SELECT)
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  return { data, error }
}
