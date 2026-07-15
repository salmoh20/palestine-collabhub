import { useState } from 'react'
import { Link } from 'react-router-dom'
import { requestPasswordReset } from '../lib/auth'
import { useLanguage } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'

function ForgotPasswordPage() {
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error: resetError } = await requestPasswordReset(email)
    setLoading(false)

    if (resetError) {
      setError(resetError.message)
      return
    }
    setSent(true)
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 px-4">
      <div className="py-4 flex justify-end">
        <LanguageToggle />
      </div>
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-sm">
          {sent ? (
            <div className="text-center">
              <h1 className="text-2xl font-bold text-ps-black">{t('forgot_sent_title')}</h1>
              <p className="mt-2 text-gray-600">{t('forgot_sent_body', { email })}</p>
              <Link to="/login" className="mt-6 inline-block text-sm font-semibold text-ps-green underline">
                {t('forgot_back_to_login')}
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-ps-black text-center">{t('forgot_title')}</h1>
              <p className="mt-1 text-sm text-gray-600 text-center">{t('forgot_subtitle')}</p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('forgot_email_label')}</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    dir="ltr"
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
                  />
                </div>

                {error && <p className="text-sm text-ps-red">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-ps-green px-3 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark disabled:opacity-50"
                >
                  {loading ? t('forgot_sending') : t('forgot_submit')}
                </button>
              </form>

              <p className="mt-4 text-center text-sm text-gray-600">
                <Link to="/login" className="font-semibold text-ps-green underline">
                  {t('forgot_back_to_login')}
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ForgotPasswordPage
