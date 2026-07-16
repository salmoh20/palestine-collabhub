import { useState } from 'react'
import { getBusinessByAccessCode, submitEditRequest } from '../lib/businesses'
import { useLanguage } from '../context/LanguageContext'
import PublicNav from '../components/PublicNav'
import BusinessForm from '../components/BusinessForm'

function EditRequestPage() {
  const { t } = useLanguage()
  const [code, setCode] = useState('')
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupError, setLookupError] = useState('')
  const [business, setBusiness] = useState(null)

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  async function handleLookup(e) {
    e.preventDefault()
    setLookupError('')
    setLookupLoading(true)
    const { data, error } = await getBusinessByAccessCode(code)
    setLookupLoading(false)

    if (error || !data) {
      setLookupError(t('edit_code_error'))
      return
    }
    setBusiness(data)
  }

  async function handleSubmit(payload) {
    setSubmitting(true)
    setSubmitError('')
    const { error } = await submitEditRequest(business.id, payload)
    setSubmitting(false)

    if (error) {
      setSubmitError(error.message)
      return
    }
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PublicNav />
        <div className="max-w-lg mx-auto px-4 py-10 text-center">
          <h1 className="text-2xl font-bold text-ps-black">{t('edit_success_title')}</h1>
          <p className="mt-2 text-gray-600">{t('edit_success_body')}</p>
        </div>
      </div>
    )
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PublicNav />
        <div className="max-w-sm mx-auto px-4 py-10">
          <h1 className="text-2xl font-bold text-ps-black text-center">{t('edit_title')}</h1>
          <p className="mt-1 text-sm text-gray-600 text-center">{t('edit_code_prompt')}</p>

          <form onSubmit={handleLookup} className="mt-6 space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('edit_code_label')}</label>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                dir="ltr"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-ps-green"
              />
            </div>

            {lookupError && <p className="text-sm text-ps-red">{lookupError}</p>}

            <button
              type="submit"
              disabled={lookupLoading}
              className="w-full rounded-lg bg-ps-green px-3 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark disabled:opacity-50"
            >
              {lookupLoading ? t('edit_code_submitting') : t('edit_code_submit')}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicNav />
      <div className="max-w-lg mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-ps-black text-center">{t('edit_form_title')}</h1>
        <p className="mt-1 text-sm text-gray-600 text-center">{t('edit_form_subtitle')}</p>

        <div className="mt-6">
          <BusinessForm
            initialValues={{
              brand_name: business.brand_name,
              description: business.description,
              category_id: business.category_id || (business.category_custom ? '__other__' : ''),
              category_custom: business.category_custom || '',
              location_ids: business.locations.map((l) => l.id),
              email: business.email || '',
              phone: business.phone || '',
              whatsapp: business.whatsapp || '',
              website: business.website || '',
              facebook_handle: business.facebook_handle || '',
              instagram_handle: business.instagram_handle || '',
              tiktok_handle: business.tiktok_handle || '',
            }}
            onSubmit={handleSubmit}
            submitting={submitting}
            error={submitError}
            submitLabel={t('edit_submit')}
            submittingLabel={t('edit_submitting')}
          />
        </div>
      </div>
    </div>
  )
}

export default EditRequestPage
