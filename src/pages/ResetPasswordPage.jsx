import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { updatePassword } from '../lib/auth'
import { useLanguage } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'

function ResetPasswordPage() {
  const { t } = useLanguage()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    const { error: updateError } = await updatePassword(password)
    setLoading(false)

    if (updateError) {
      setError(updateError.message)
      return
    }
    setDone(true)
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 px-4">
      <div className="py-4 flex justify-end">
        <LanguageToggle />
      </div>
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-sm">
          {done ? (
            <div className="text-center">
              <h1 className="text-2xl font-bold text-ps-black">{t('reset_success')}</h1>
              <Link
                to="/dashboard"
                className="mt-6 inline-block rounded-lg bg-ps-green px-4 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark"
              >
                {t('reset_go_to_dashboard')}
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-ps-black text-center">{t('reset_title')}</h1>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('reset_password_label')}</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">{t('reset_confirm_label')}</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
                  />
                </div>

                {error && <p className="text-sm text-ps-red">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-ps-green px-3 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark disabled:opacity-50"
                >
                  {loading ? t('reset_updating') : t('reset_submit')}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ResetPasswordPage
