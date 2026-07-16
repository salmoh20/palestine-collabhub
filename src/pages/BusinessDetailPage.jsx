import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getBusinessById } from '../lib/businesses'
import { useLanguage } from '../context/LanguageContext'
import PublicNav from '../components/PublicNav'
import ExpandableText from '../components/ExpandableText'

function BusinessDetailPage() {
  const { id } = useParams()
  const { t, language } = useLanguage()
  const labelKey = language === 'ar' ? 'name_ar' : 'name_en'

  const [business, setBusiness] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    async function load() {
      const { data, error } = await getBusinessById(id)
      if (error) return setStatus('error')
      if (!data) return setStatus('not-found')
      setBusiness(data)
      setStatus('ready')
    }
    load()
  }, [id])

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50">
        <PublicNav />
        <p className="max-w-2xl mx-auto px-4 py-10 text-sm text-gray-500">{t('home_loading')}</p>
      </div>
    )
  }

  if (status === 'not-found') {
    return (
      <div className="min-h-screen bg-gray-50">
        <PublicNav />
        <div className="max-w-2xl mx-auto px-4 py-10 text-center">
          <h1 className="text-xl font-semibold text-ps-black">{t('detail_not_found_title')}</h1>
          <p className="mt-2 text-gray-600">{t('detail_not_found_body')}</p>
          <Link to="/" className="mt-4 inline-block text-sm font-medium text-ps-green underline">
            {t('detail_back')}
          </Link>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gray-50">
        <PublicNav />
        <p className="max-w-2xl mx-auto px-4 py-10 text-sm text-ps-red">{t('detail_error')}</p>
      </div>
    )
  }

  const {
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
    <div className="min-h-screen bg-gray-50">
      <PublicNav />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="rounded-2xl bg-white shadow-sm border border-gray-200 overflow-hidden">
          <div className="flag-accent" />
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <h1 className="text-2xl font-extrabold text-ps-black break-words">{brand_name}</h1>
              {categoryLabel && (
                <span className="shrink-0 rounded-full bg-ps-green/10 px-3 py-1 text-xs font-semibold text-ps-green-dark">
                  {categoryLabel}
                </span>
              )}
            </div>

            {locations?.length > 0 && (
              <p className="mt-2 text-sm text-gray-500">📍 {locations.map((l) => l[labelKey]).join(' · ')}</p>
            )}

            <div className="mt-5">
              <ExpandableText
                label={t('card_description_label')}
                text={description}
                maxChars={280}
                seeMoreLabel={t('see_more')}
                seeLessLabel={t('see_less')}
              />
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {phone && (
                <div className="rounded-lg bg-gray-50 px-3.5 py-3">
                  <p className="text-gray-400 text-xs font-medium">{t('card_phone_label')}</p>
                  <p className="font-semibold text-gray-900 mt-0.5" dir="ltr">{phone}</p>
                </div>
              )}
              {whatsapp && (
                <div className="rounded-lg bg-gray-50 px-3.5 py-3">
                  <p className="text-gray-400 text-xs font-medium">{t('card_whatsapp_label')}</p>
                  <p className="font-semibold text-gray-900 mt-0.5" dir="ltr">{whatsapp}</p>
                </div>
              )}
              {email && (
                <div className="rounded-lg bg-gray-50 px-3.5 py-3 sm:col-span-2">
                  <p className="text-gray-400 text-xs font-medium">{t('card_email_label')}</p>
                  <p className="font-semibold text-gray-900 mt-0.5 truncate" dir="ltr">{email}</p>
                </div>
              )}
              {website && (
                <div className="rounded-lg bg-gray-50 px-3.5 py-3 sm:col-span-2">
                  <p className="text-gray-400 text-xs font-medium">{t('card_website_label')}</p>
                  <a href={website} target="_blank" rel="noreferrer" className="font-semibold text-ps-green-dark underline break-all" dir="ltr">
                    {website}
                  </a>
                </div>
              )}
            </div>

            {(facebook_handle || instagram_handle || tiktok_handle) && (
              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                {facebook_handle && (
                  <a href={`https://facebook.com/${facebook_handle}`} target="_blank" rel="noreferrer" className="text-ps-green-dark underline" dir="ltr">
                    Facebook
                  </a>
                )}
                {instagram_handle && (
                  <a href={`https://instagram.com/${instagram_handle}`} target="_blank" rel="noreferrer" className="text-ps-green-dark underline" dir="ltr">
                    Instagram
                  </a>
                )}
                {tiktok_handle && (
                  <a href={`https://tiktok.com/@${tiktok_handle}`} target="_blank" rel="noreferrer" className="text-ps-green-dark underline" dir="ltr">
                    TikTok
                  </a>
                )}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg bg-ps-green px-4 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark"
                >
                  {t('card_whatsapp_label')}
                </a>
              )}
              <Link
                to="/edit"
                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                {t('detail_request_edit_cta')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BusinessDetailPage
