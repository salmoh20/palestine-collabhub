import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import ExpandableText from './ExpandableText'

function CopyRow({ label, value }) {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // ignore
    }
  }

  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <div className="min-w-0">
        <span className="text-gray-400">{label}: </span>
        <span className="text-gray-800" dir="ltr">{value}</span>
      </div>
      <button onClick={handleCopy} className="shrink-0 text-xs font-medium text-ps-green hover:text-ps-green-dark">
        {copied ? t('card_copied') : t('card_copy')}
      </button>
    </div>
  )
}

function BusinessCard({ business }) {
  const { t, language } = useLanguage()
  const labelKey = language === 'ar' ? 'name_ar' : 'name_en'

  const {
    id,
    brand_name,
    description,
    categories,
    category_custom,
    locations,
    phone,
    whatsapp,
    email,
    website,
    facebook_handle,
    instagram_handle,
    tiktok_handle,
  } = business

  const categoryLabel = categories ? categories[labelKey] : category_custom
  const whatsappHref = whatsapp ? `https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}` : null

  return (
    <div className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition">
      <div className="flag-accent" />

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold text-ps-black break-words">{brand_name}</h3>
          {categoryLabel && (
            <span className="shrink-0 rounded-full bg-ps-green/10 px-2.5 py-1 text-xs font-semibold text-ps-green-dark">
              {categoryLabel}
            </span>
          )}
        </div>

        {locations?.length > 0 && (
          <p className="mt-2 text-sm text-gray-500">
            📍 {locations.map((l) => l[labelKey]).join(' · ')}
          </p>
        )}

        <div className="mt-3">
          <ExpandableText
            label={t('card_description_label')}
            text={description}
            maxChars={180}
            seeMoreLabel={t('see_more')}
            seeLessLabel={t('see_less')}
          />
        </div>

        <div className="mt-3 space-y-1.5 border-t border-gray-100 pt-3">
          {phone && <CopyRow label={t('card_phone_label')} value={phone} />}
          {whatsapp && <CopyRow label={t('card_whatsapp_label')} value={whatsapp} />}
          {email && <CopyRow label={t('card_email_label')} value={email} />}
          {website && (
            <div className="text-sm">
              <span className="text-gray-400">{t('card_website_label')}: </span>
              <a href={website} target="_blank" rel="noreferrer" className="text-ps-green-dark underline break-all" dir="ltr">
                {website}
              </a>
            </div>
          )}
          {(facebook_handle || instagram_handle || tiktok_handle) && (
            <div className="flex flex-wrap gap-3 text-sm pt-1">
              {facebook_handle && (
                <a
                  href={`https://facebook.com/${facebook_handle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ps-green-dark underline"
                  dir="ltr"
                >
                  Facebook
                </a>
              )}
              {instagram_handle && (
                <a
                  href={`https://instagram.com/${instagram_handle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ps-green-dark underline"
                  dir="ltr"
                >
                  Instagram
                </a>
              )}
              {tiktok_handle && (
                <a
                  href={`https://tiktok.com/@${tiktok_handle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ps-green-dark underline"
                  dir="ltr"
                >
                  TikTok
                </a>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg bg-ps-green px-3 py-2 text-xs font-semibold text-white hover:bg-ps-green-dark"
            >
              {t('card_whatsapp_label')}
            </a>
          )}
          <Link
            to={`/business/${id}`}
            className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            {t('card_view_details')}
          </Link>
        </div>
      </div>
    </div>
  )
}

export default BusinessCard
