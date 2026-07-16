import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { getBusinessByAccessCode, getBusinessById, listApprovedBusinesses, submitEditRequest } from '../lib/businesses'
import { useLanguage } from '../context/LanguageContext'
import PublicNav from '../components/PublicNav'
import BusinessForm from '../components/BusinessForm'

function EditRequestPage() {
  const { t, language } = useLanguage()
  const labelKey = language === 'ar' ? 'name_ar' : 'name_en'
  const [searchParams] = useSearchParams()
  const presetId = searchParams.get('id')

  const [mode, setMode] = useState(null) // 'code' | 'no-code' | null (choosing)
  const [submitted, setSubmitted] = useState(false)

  // --- "I have my code" state ---
  const [code, setCode] = useState('')
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupError, setLookupError] = useState('')
  const [business, setBusiness] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // --- "I don't have my code" state ---
  const [presetBusiness, setPresetBusiness] = useState(null)
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [selectedBusiness, setSelectedBusiness] = useState(null)
  const [whatsapp, setWhatsapp] = useState('')
  const [note, setNote] = useState('')
  const [noCodeSubmitting, setNoCodeSubmitting] = useState(false)
  const [noCodeError, setNoCodeError] = useState('')

  useEffect(() => {
    if (presetId) {
      getBusinessById(presetId).then(({ data }) => {
        if (data) {
          setPresetBusiness(data)
          setSelectedBusiness(data)
          setMode('no-code')
        }
      })
    }
  }, [presetId])

  useEffect(() => {
    if (mode !== 'no-code' || presetBusiness) return
    const handle = setTimeout(async () => {
      if (!search.trim()) return setResults([])
      const { data } = await listApprovedBusinesses({ search })
      setResults(data || [])
    }, 250)
    return () => clearTimeout(handle)
  }, [search, mode, presetBusiness])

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

  async function handleNoCodeSubmit(e) {
    e.preventDefault()
    setNoCodeError('')

    if (!selectedBusiness) {
      setNoCodeError(t('edit_nocode_error_business'))
      return
    }
    if (!whatsapp.trim()) {
      setNoCodeError(t('edit_nocode_error_whatsapp'))
      return
    }
    if (!note.trim()) {
      setNoCodeError(t('edit_nocode_error_note'))
      return
    }

    setNoCodeSubmitting(true)
    const { error } = await submitEditRequest(selectedBusiness.id, {
      request_type: 'unverified',
      whatsapp,
      note,
    })
    setNoCodeSubmitting(false)

    if (error) {
      setNoCodeError(error.message)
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

  // Mode chooser (skip if we arrived with a preset business id)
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

  // "I have my code" flow
  if (mode === 'code') {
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

            <button
              onClick={() => setMode(null)}
              className="mt-4 block mx-auto text-sm font-medium text-gray-500 hover:text-gray-700"
            >
              {t('edit_back_to_choice')}
            </button>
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

  // "I don't have my code" flow
  return (
    <div className="min-h-screen bg-gray-50">
      <PublicNav />
      <div className="max-w-sm mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-ps-black text-center">{t('edit_no_code_title')}</h1>
        <p className="mt-1 text-sm text-gray-600 text-center">{t('edit_nocode_prompt')}</p>

        <form onSubmit={handleNoCodeSubmit} className="mt-6 space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          {!presetBusiness && (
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
          )}

          {presetBusiness && (
            <div className="rounded-lg border border-ps-green bg-ps-green/5 px-3 py-2 text-sm font-medium text-gray-900">
              {presetBusiness.brand_name}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">{t('edit_nocode_whatsapp_label')}</label>
            <input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              dir="ltr"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">{t('edit_nocode_note_label')}</label>
            <textarea
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('edit_nocode_note_placeholder')}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
            />
          </div>

          {noCodeError && <p className="text-sm text-ps-red">{noCodeError}</p>}

          <button
            type="submit"
            disabled={noCodeSubmitting}
            className="w-full rounded-lg bg-ps-green px-3 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark disabled:opacity-50"
          >
            {noCodeSubmitting ? t('edit_submitting') : t('edit_submit')}
          </button>
        </form>

        {!presetBusiness && (
          <button
            onClick={() => setMode(null)}
            className="mt-4 block mx-auto text-sm font-medium text-gray-500 hover:text-gray-700"
          >
            {t('edit_back_to_choice')}
          </button>
        )}
      </div>
    </div>
  )
}

export default EditRequestPage
