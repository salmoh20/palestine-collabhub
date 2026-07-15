import { useState } from 'react'
import { useLanguage } from '../context/LanguageContext'

function CopyRow({ label, value }) {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // clipboard API unavailable — fail silently, text is still selectable
    }
  }

  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <div className="min-w-0">
        <span className="text-gray-400">{label}: </span>
        <span className="text-gray-800" dir="ltr">{value}</span>
      </div>
      <button
        onClick={handleCopy}
        className="shrink-0 text-xs font-medium text-ps-green hover:text-ps-green-dark"
      >
        {copied ? t('card_copied') : t('card_copy')}
      </button>
    </div>
  )
}

function ContactDetails({ business }) {
  const { t } = useLanguage()
  const { phone_whatsapp, show_phone, email, link } = business

  return (
    <div className="space-y-1.5">
      {show_phone && <CopyRow label={t('card_phone_label')} value={phone_whatsapp} />}
      <CopyRow label={t('card_email_label')} value={email} />
      {link && (
        <div className="text-sm">
          <span className="text-gray-400">{t('card_link_label')}: </span>
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className="text-ps-green-dark underline break-all"
            dir="ltr"
          >
            {link}
          </a>
        </div>
      )}
    </div>
  )
}

export default ContactDetails
