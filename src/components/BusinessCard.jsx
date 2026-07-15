import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { sendPartnershipRequest } from '../lib/partnerships'
import RequestPartnershipModal from './RequestPartnershipModal'
import ContactDetails from './ContactDetails'
import ExpandableText from './ExpandableText'

function BusinessCard({ business, requestStatus, onRequestSent }) {
  const { user } = useAuth()
  const { t, language } = useLanguage()
  const labelKey = language === 'ar' ? 'name_ar' : 'name_en'
  const [modalOpen, setModalOpen] = useState(false)
  const [localStatus, setLocalStatus] = useState(requestStatus || null)

  const {
    id,
    brand_name,
    description,
    categories,
    locations,
    phone_whatsapp,
    show_phone,
    email,
    link,
  } = business

  const whatsappHref = `https://wa.me/${phone_whatsapp.replace(/[^0-9]/g, '')}`
  const isOwn = user?.id === id

  async function handleSendRequest(message) {
    const { error } = await sendPartnershipRequest(user.id, id, message)
    if (!error) {
      setLocalStatus('pending')
      onRequestSent?.(id)
    }
    return { error }
  }

  return (
    <div className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition">
      <div className="flag-accent" />

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold text-ps-black break-words">{brand_name}</h3>
          {categories && (
            <span className="shrink-0 rounded-full bg-ps-green/10 px-2.5 py-1 text-xs font-semibold text-ps-green-dark">
              {categories[labelKey]}
            </span>
          )}
        </div>

        <div className="mt-3">
          <ExpandableText
            label={t('card_description_label')}
            text={description}
            maxChars={180}
            seeMoreLabel={t('see_more')}
            seeLessLabel={t('see_less')}
          />
        </div>

        <p className="mt-3 text-sm text-gray-500">📍 {locations?.[labelKey]}</p>

        <div className="mt-3 border-t border-gray-100 pt-3">
          <ContactDetails business={business} />
        </div>

        {!isOwn && (
          <div className="mt-4 flex flex-wrap gap-2">
            {show_phone && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg bg-ps-green px-3 py-2 text-xs font-semibold text-white hover:bg-ps-green-dark"
              >
                {t('card_message_whatsapp')}
              </a>
            )}

            {localStatus === null && (
              <button
                onClick={() => setModalOpen(true)}
                className="rounded-lg border border-ps-red px-3 py-2 text-xs font-semibold text-ps-red hover:bg-ps-red/5"
              >
                {t('card_request_partnership')}
              </button>
            )}
            {localStatus === 'pending' && (
              <span className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
                {t('card_request_pending')}
              </span>
            )}
            {localStatus === 'accepted' && (
              <span className="rounded-lg border border-ps-green bg-ps-green/10 px-3 py-2 text-xs font-semibold text-ps-green-dark">
                {t('card_partnership_accepted')}
              </span>
            )}
            {localStatus === 'declined' && (
              <span className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-500">
                {t('card_request_declined')}
              </span>
            )}
          </div>
        )}
      </div>

      {modalOpen && (
        <RequestPartnershipModal
          business={business}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSendRequest}
        />
      )}
    </div>
  )
}

export default BusinessCard
