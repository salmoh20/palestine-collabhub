import { supabase } from './supabaseClient'

export async function sendPartnershipRequest(requesterId, recipientId, message = '') {
  const { data, error } = await supabase
    .from('partnership_requests')
    .insert({ requester_id: requesterId, recipient_id: recipientId, message })
    .select()
    .maybeSingle()

  return { data, error }
}

// Checks if a request already exists between these two businesses (in this direction),
// so the profile page can show "pending"/"accepted" instead of a duplicate button.
export async function getRequestBetween(requesterId, recipientId) {
  const { data, error } = await supabase
    .from('partnership_requests')
    .select('id, status')
    .eq('requester_id', requesterId)
    .eq('recipient_id', recipientId)
    .maybeSingle()

  return { data, error }
}

const REQUESTER_BUSINESS_FIELDS = `
  id, brand_name, description, phone_whatsapp, show_phone, email, link,
  categories ( id, name_en, name_ar ), locations ( id, name_en, name_ar )
`

export async function getIncomingRequests(userId) {
  const { data, error } = await supabase
    .from('partnership_requests')
    .select(
      `id, message, status, created_at,
       requester:businesses!partnership_requests_requester_id_fkey ( ${REQUESTER_BUSINESS_FIELDS} )`
    )
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false })

  return { data, error }
}

export async function getOutgoingRequests(userId) {
  const { data, error } = await supabase
    .from('partnership_requests')
    .select(
      `id, message, status, created_at,
       recipient:businesses!partnership_requests_recipient_id_fkey ( ${REQUESTER_BUSINESS_FIELDS} )`
    )
    .eq('requester_id', userId)
    .order('created_at', { ascending: false })

  return { data, error }
}

export async function updateRequestStatus(requestId, status) {
  const { data, error } = await supabase
    .from('partnership_requests')
    .update({ status })
    .eq('id', requestId)
    .select()
    .maybeSingle()

  return { data, error }
}
