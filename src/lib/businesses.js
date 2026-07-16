import { supabase } from './supabaseClient'
import { generateAccessCode } from './accessCode'

const BUSINESS_SELECT = `
  id,
  name,
  brand_name,
  description,
  category_id,
  category_custom,
  email,
  phone,
  whatsapp,
  website,
  facebook_handle,
  instagram_handle,
  tiktok_handle,
  status,
  created_at,
  categories ( id, name_en, name_ar ),
  business_locations ( locations ( id, name_en, name_ar ) )
`

function normalize(row) {
  if (!row) return row
  return {
    ...row,
    locations: (row.business_locations || []).map((bl) => bl.locations).filter(Boolean),
  }
}

export async function listApprovedBusinesses({ categoryId, locationId, search } = {}) {
  let query = supabase
    .from('businesses')
    .select(BUSINESS_SELECT)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })

  if (categoryId) query = query.eq('category_id', categoryId)
  if (search && search.trim()) query = query.ilike('brand_name', `%${search.trim()}%`)

  const { data, error } = await query
  if (error) return { data: null, error }

  let rows = (data || []).map(normalize)
  if (locationId) {
    rows = rows.filter((b) => b.locations.some((l) => l.id === locationId))
  }
  return { data: rows, error: null }
}

export async function getBusinessById(id) {
  const { data, error } = await supabase
    .from('businesses')
    .select(BUSINESS_SELECT)
    .eq('id', id)
    .maybeSingle()

  return { data: normalize(data), error }
}

export async function getBusinessByAccessCode(code) {
  const { data, error } = await supabase
    .from('businesses')
    .select(BUSINESS_SELECT)
    .eq('access_code', code.trim().toUpperCase())
    .maybeSingle()

  return { data: normalize(data), error }
}

// fields: { brand_name, description, category_id, category_custom, email, phone,
//           whatsapp, website, facebook_handle, instagram_handle, tiktok_handle,
//           location_ids: [] }
export async function createBusiness(fields) {
  const accessCode = generateAccessCode()
  const { location_ids, ...businessFields } = fields

  const { data, error } = await supabase
    .from('businesses')
    .insert({ ...businessFields, access_code: accessCode })
    .select('id')
    .single()

  if (error) return { data: null, error }

  if (location_ids?.length) {
    const rows = location_ids.map((location_id) => ({ business_id: data.id, location_id }))
    const { error: locError } = await supabase.from('business_locations').insert(rows)
    if (locError) return { data: null, error: locError }
  }

  return { data: { id: data.id, accessCode }, error: null }
}

// Submits a proposed change — never writes directly to `businesses`.
// pendingData carries the full new field set, including location_ids.
export async function submitEditRequest(businessId, pendingData) {
  const { error } = await supabase
    .from('edit_requests')
    .insert({ business_id: businessId, pending_data: pendingData })

  return { error }
}
