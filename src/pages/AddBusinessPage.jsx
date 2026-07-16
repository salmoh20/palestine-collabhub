import { useState } from 'react'
import { Link } from 'react-router-dom'
import { createBusiness } from '../lib/businesses'
import { useLanguage } from '../context/LanguageContext'
import PublicNav from '../components/PublicNav'
import BusinessForm from '../components/BusinessForm'

function AddBusinessPage() {
  const { t } = useLanguage()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null) // { id, accessCode }

  async function handleSubmit(payload) {
    setSubmitting(true)
    setError('')
    const { data, error: submitError } = await createBusiness(payload)
    setSubmitting(false)

    if (submitError) {
      setError(submitError.message)
      return
    }
    setResult(data)
  }

  if (result) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PublicNav />
        <div className="max-w-lg mx-auto px-4 py-10">
          <div className="rounded-xl bg-white border border-gray-200 shadow-sm overflow-hidden text-center">
            <div className="flag-accent" />
            <div className="p-8">
              <h1 className="text-2xl font-bold text-ps-black">{t('add_success_title')}</h1>
              <p className="mt-2 text-gray-600">{t('add_success_body')}</p>

              <div className="mt-6 rounded-lg bg-ps-green/5 border border-ps-green/30 p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {t('add_access_code_label')}
                </p>
                <p className="mt-1 text-2xl font-mono font-bold text-ps-green-dark tracking-wider" dir="ltr">
                  {result.accessCode}
                </p>
                <p className="mt-3 text-sm text-gray-500">{t('add_access_code_warning')}</p>
              </div>

              <div className="mt-6 flex justify-center gap-3">
                <Link
                  to={`/business/${result.id}`}
                  className="rounded-lg bg-ps-green px-4 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark"
                >
                  {t('add_view_listing_cta')}
                </Link>
                <Link
                  to="/"
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  {t('add_back_home')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicNav />
      <div className="max-w-lg mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-ps-black text-center">{t('add_title')}</h1>
        <p className="mt-1 text-sm text-gray-600 text-center">{t('add_subtitle')}</p>

        <div className="mt-6">
          <BusinessForm
            onSubmit={handleSubmit}
            submitting={submitting}
            error={error}
            submitLabel={t('add_submit')}
            submittingLabel={t('add_submitting')}
          />
        </div>
      </div>
    </div>
  )
}

export default AddBusinessPage
