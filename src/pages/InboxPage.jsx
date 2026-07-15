import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import {
  getIncomingRequests,
  getOutgoingRequests,
  updateRequestStatus,
} from '../lib/partnerships'
import TopNav from '../components/TopNav'
import ContactDetails from '../components/ContactDetails'
import ExpandableText from '../components/ExpandableText'

function initials(name) {
  return (name || '')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function StatusBadge({ status, label }) {
  const styles = {
    pending: 'bg-amber-50 text-amber-700 border-amber-300',
    accepted: 'bg-ps-green/10 text-ps-green-dark border-ps-green',
    declined: 'bg-gray-50 text-gray-500 border-gray-300',
  }
  return (
    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}>
      {label}
    </span>
  )
}

function RequestCard({ business, message, status, direction, labelKey, t, onAccept, onDecline }) {
  const whatsappHref = business.show_phone
    ? `https://wa.me/${business.phone_whatsapp.replace(/[^0-9]/g, '')}`
    : null

  const statusLabels = {
    pending: t('card_request_pending'),
    accepted: t('card_partnership_accepted'),
    declined: t('card_request_declined'),
  }

  return (
    <div className="rounded-xl bg-white border border-gray-200 shadow-sm overflow-hidden">
      <div className="flag-accent" />
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 shrink-0 rounded-full bg-ps-black text-white flex items-center justify-center text-base font-bold">
            {initials(business.brand_name)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <Link to={`/business/${business.id}`} className="font-bold text-ps-black hover:underline break-words">
                  {business.brand_name}
                </Link>
                {business.categories && (
                  <span className="ms-2 rounded-full bg-ps-green/10 px-2.5 py-0.5 text-xs font-semibold text-ps-green-dark">
                    {business.categories[labelKey]}
                  </span>
                )}
              </div>
              <StatusBadge status={status} label={statusLabels[status]} />
            </div>

            <p className="mt-1 text-sm text-gray-500">📍 {business.locations?.[labelKey]}</p>

            <div className="mt-2">
              <ExpandableText
                label={t('card_description_label')}
                text={business.description}
                maxChars={220}
                seeMoreLabel={t('see_more')}
                seeLessLabel={t('see_less')}
              />
            </div>

            {message && (
              <div className="mt-3 rounded-lg bg-gray-50 px-3.5 py-2.5 text-sm text-gray-700 italic">
                "{message}"
              </div>
            )}

            <div className="mt-3 border-t border-gray-100 pt-3">
              <ContactDetails business={business} />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {direction === 'received' && status === 'pending' && (
                <>
                  <button
                    onClick={onAccept}
                    className="rounded-lg bg-ps-green px-4 py-2 text-xs font-semibold text-white hover:bg-ps-green-dark"
                  >
                    {t('inbox_accept')}
                  </button>
                  <button
                    onClick={onDecline}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    {t('inbox_decline')}
                  </button>
                </>
              )}

              {status === 'accepted' && whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg bg-ps-green px-4 py-2 text-xs font-semibold text-white hover:bg-ps-green-dark"
                >
                  {t('card_message_whatsapp')}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function InboxPage() {
  const { user } = useAuth()
  const { t, language, isRtl } = useLanguage()
  const labelKey = language === 'ar' ? 'name_ar' : 'name_en'
  const [tab, setTab] = useState('received') // received | sent
  const [incoming, setIncoming] = useState([])
  const [outgoing, setOutgoing] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) loadRequests()
  }, [user])

  async function loadRequests() {
    setLoading(true)
    const [{ data: inc }, { data: out }] = await Promise.all([
      getIncomingRequests(user.id),
      getOutgoingRequests(user.id),
    ])
    setIncoming(inc || [])
    setOutgoing(out || [])
    setLoading(false)
  }

  async function handleRespond(requestId, newStatus) {
    await updateRequestStatus(requestId, newStatus)
    await loadRequests()
  }

  const pendingCount = incoming.filter((r) => r.status === 'pending').length

  return (
    <div className="min-h-screen bg-gray-50">
      <TopNav active="inbox" />

      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-ps-black">{t('inbox_title')}</h1>
        <p className="mt-1 text-sm text-gray-500">{t('inbox_subtitle')}</p>

        {/* Segmented tab control with a sliding active indicator */}
        <div className="mt-6 relative inline-grid grid-cols-2 rounded-xl bg-white border border-gray-200 shadow-sm p-1 w-full sm:w-auto sm:min-w-[22rem]">
          <div
            className="absolute inset-y-1 w-[calc(50%-0.25rem)] rounded-lg bg-ps-green transition-transform duration-200 ease-out"
            style={{
              transform:
                tab === 'received'
                  ? 'translateX(0.25rem)'
                  : isRtl
                  ? 'translateX(calc(-100% - 0.25rem))'
                  : 'translateX(calc(100% + 0.25rem))',
            }}
          />
          <button
            onClick={() => setTab('received')}
            className={`relative z-10 flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
              tab === 'received' ? 'text-white' : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            {t('inbox_received')}
            {pendingCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs leading-none ${
                  tab === 'received' ? 'bg-white/25' : 'bg-ps-red/10 text-ps-red'
                }`}
              >
                {pendingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('sent')}
            className={`relative z-10 flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
              tab === 'sent' ? 'text-white' : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            {t('inbox_sent')}
          </button>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-gray-500">{t('inbox_loading')}</p>
        ) : tab === 'received' ? (
          incoming.length === 0 ? (
            <p className="mt-6 text-sm text-gray-500">{t('inbox_no_received')}</p>
          ) : (
            <div className="mt-6 space-y-4">
              {incoming.map((req) => (
                <RequestCard
                  key={req.id}
                  business={req.requester}
                  message={req.message}
                  status={req.status}
                  direction="received"
                  labelKey={labelKey}
                  t={t}
                  onAccept={() => handleRespond(req.id, 'accepted')}
                  onDecline={() => handleRespond(req.id, 'declined')}
                />
              ))}
            </div>
          )
        ) : outgoing.length === 0 ? (
          <p className="mt-6 text-sm text-gray-500">{t('inbox_no_sent')}</p>
        ) : (
          <div className="mt-6 space-y-4">
            {outgoing.map((req) => (
              <RequestCard
                key={req.id}
                business={req.recipient}
                message={req.message}
                status={req.status}
                direction="sent"
                labelKey={labelKey}
                t={t}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default InboxPage
