import { useState, useEffect } from 'react'
import { getBusinessByAccessCode, listApprovedBusinesses, submitEditRequest } from '../lib/businesses'
import { useLanguage } from '../context/LanguageContext'
import PublicNav from '../components/PublicNav'
import BusinessForm from '../components/BusinessForm'

function businessToInitialValues(business) {
  return {
    name: business.name || '',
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
  }
}

function EditRequestPage() {
  const { t } = useLanguage()

  const [mode, setMode] = useState(null) // 'code' | 'no-code' | null (choosing)
  const [business, setBusiness] = useState(null) // resolved business, either path
  const [contactWhatsapp, setContactWhatsapp] = useState(null) // set only on no-code path
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // --- "I have my code" step ---
  const [code, setCode] = useState('')
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupError, setLookupError] = useState('')

  // --- "I don't have my code" step ---
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [selectedBusiness, setSelectedBusiness] = useState(null)
  const [whatsappInput, setWhatsappInput] = useState('')
  const [noCodeError, setNoCodeError] = useState('')

  useEffect(() => {
    if (mode !== 'no-code' || selectedBusiness) return
    const handle = setTimeout(async () => {
      if (!search.trim()) return setResults([])
      const { data } = await listApprovedBusinesses({ search })
      setResults(data || [])
    }, 250)
    return () => clearTimeout(handle)
  }, [search, mode, selectedBusiness])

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

  function handleNoCodeContinue(e) {
    e.preventDefault()
    setNoCodeError('')

    if (!selectedBusiness) {
      setNoCodeError(t('edit_nocode_error_business'))
      return
    }
    if (!whatsappInput.trim()) {
      setNoCodeError(t('edit_nocode_error_whatsapp'))
      return
    }

    setContactWhatsapp(whatsappInput)
    setBusiness(selectedBusiness)
  }

  async function handleFormSubmit(payload) {
    setSubmitting(true)
    setSubmitError('')

    const pendingData = contactWhatsapp
      ? { ...payload, whatsapp_contact: contactWhatsapp, request_type: 'unverified' }
      : payload

    const { error } = await submitEditRequest(business.id, pendingData)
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

  // Once we have a resolved business (either path), show the same full form.
  if (business) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PublicNav />
        <div className="max-w-lg mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold text-ps-black text-center">{t('edit_form_title')}</h1>
          <p className="mt-1 text-sm text-gray-600 text-center">{t('edit_form_subtitle')}</p>

          <div className="mt-6">
            <BusinessForm
              initialValues={businessToInitialValues(business)}
              onSubmit={handleFormSubmit}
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

  // Mode chooser
  if (!mode) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PublicNav />
        <div className="max-w-sm mx-auto px-4 py-10">
          <h1 className="text-2xl font-bold text-ps-black text-center">{t('edit_title')}</h1>
          <p className="mt-1 text-sm text-gray-600 text-center">{t('edit_choose_prompt')}</p>

          <div className="mt-6 space-y-3">
            <button
              onClick={() => setMode('code')}
              className="w-full rounded-xl border border-gray-200 bg-white p-4 text-start shadow-sm hover:border-ps-green transition"
            >
              <p className="font-semibold text-gray-900">{t('edit_have_code_title')}</p>
              <p className="text-sm text-gray-500 mt-0.5">{t('edit_have_code_body')}</p>
            </button>
            <button
              onClick={() => setMode('no-code')}
              className="w-full rounded-xl border border-gray-200 bg-white p-4 text-start shadow-sm hover:border-ps-green transition"
            >
              <p className="font-semibold text-gray-900">{t('edit_no_code_title')}</p>
              <p className="text-sm text-gray-500 mt-0.5">{t('edit_no_code_body')}</p>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // "I have my code" step
  if (mode === 'code') {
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

          <button onClick={() => setMode(null)} className="mt-4 block mx-auto text-sm font-medium text-gray-500 hover:text-gray-700">
            {t('edit_back_to_choice')}
          </button>
        </div>
      </div>
    )
  }

  // "I don't have my code" step
  return (
    <div className="min-h-screen bg-gray-50">
      <PublicNav />
      <div className="max-w-sm mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-ps-black text-center">{t('edit_no_code_title')}</h1>
        <p className="mt-1 text-sm text-gray-600 text-center">{t('edit_nocode_prompt')}</p>

        <form onSubmit={handleNoCodeContinue} className="mt-6 space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div>
            <label className="block text-sm font-medium text-gray-700">{t('edit_nocode_business_label')}</label>
            {selectedBusiness ? (
              <div className="mt-1 flex items-center justify-between gap-2 rounded-lg border border-ps-green bg-ps-green/5 px-3 py-2 text-sm">
                <span className="font-medium text-gray-900">{selectedBusiness.brand_name}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBusiness(null)
                    setSearch('')
                  }}
                  className="text-xs font-semibold text-gray-500 hover:text-gray-700"
                >
                  {t('edit_nocode_change')}
                </button>
              </div>
            ) : (
              <>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('home_search_placeholder')}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
                />
                {results.length > 0 && (
                  <ul className="mt-1.5 rounded-lg border border-gray-200 bg-white shadow-sm max-h-48 overflow-auto">
                    {results.map((b) => (
                      <li
                        key={b.id}
                        onClick={() => setSelectedBusiness(b)}
                        className="px-3.5 py-2 text-sm cursor-pointer hover:bg-gray-50"
                      >
                        {b.brand_name}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">{t('edit_nocode_whatsapp_label')}</label>
            <input
              value={whatsappInput}
              onChange={(e) => setWhatsappInput(e.target.value)}
              dir="ltr"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
            />
          </div>

          {noCodeError && <p className="text-sm text-ps-red">{noCodeError}</p>}

          <button
            type="submit"
            className="w-full rounded-lg bg-ps-green px-3 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark"
          >
            {t('edit_nocode_continue')}
          </button>
        </form>

        <button onClick={() => setMode(null)} className="mt-4 block mx-auto text-sm font-medium text-gray-500 hover:text-gray-700">
          {t('edit_back_to_choice')}
        </button>
      </div>
    </div>
  )
}

export default EditRequestPage
