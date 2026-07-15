import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { signInWithIdentifier } from '../lib/auth'
import { useLanguage } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'

function LoginPage() {
  const { t } = useLanguage()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { error: signInError } = await signInWithIdentifier(identifier.trim(), password)
    setLoading(false)

    if (signInError) {
      setError(signInError.message)
      return
    }

    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 px-4">
      <div className="py-4 flex justify-end">
        <LanguageToggle />
      </div>
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold text-ps-black text-center">{t('login_title')}</h1>
          <p className="mt-1 text-sm text-gray-600 text-center">{t('app_name')}</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('login_identifier_label')}</label>
              <input
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">{t('login_password_label')}</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
              />
              <div className="mt-1.5 text-end">
                <Link to="/forgot-password" className="text-xs font-medium text-gray-500 hover:text-ps-green">
                  {t('login_forgot_password')}
                </Link>
              </div>
            </div>

            {error && <p className="text-sm text-ps-red">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-ps-green px-3 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark disabled:opacity-50"
            >
              {loading ? t('login_submitting') : t('login_submit')}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-gray-600">
            {t('login_no_account')}{' '}
            <Link to="/register" className="font-semibold text-ps-green underline">
              {t('login_register_link')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
