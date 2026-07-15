import { useState } from 'react'
import { useLanguage } from '../context/LanguageContext'

function RequestPartnershipModal({ business, onClose, onSubmit }) {
  const { t } = useLanguage()
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setSending(true)
    setError('')
    const { error: submitError } = await onSubmit(message)
    setSending(false)
    if (submitError) {
      setError(submitError.message || 'Something went wrong. Try again.')
      return
    }
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-white shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flag-accent" />
        <div className="p-6">
          <h2 className="text-lg font-bold text-ps-black">{t('modal_title')}</h2>
          <p className="mt-1 text-sm text-gray-500">
            {t('modal_subtitle', { name: business.brand_name })}
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                {t('modal_message_label')}
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('modal_message_placeholder')}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
              />
            </div>

            {error && <p className="text-sm text-ps-red">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                {t('modal_cancel')}
              </button>
              <button
                type="submit"
                disabled={sending}
                className="rounded-lg bg-ps-green px-4 py-2 text-sm font-semibold text-white hover:bg-ps-green-dark disabled:opacity-50"
              >
                {sending ? t('modal_sending') : t('modal_send')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default RequestPartnershipModal
