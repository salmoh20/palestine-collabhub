import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { getBusinessById, updateBusinessProfile } from '../lib/businesses'
import { getRequestBetween, sendPartnershipRequest } from '../lib/partnerships'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import TopNav from '../components/TopNav'
import RequestPartnershipModal from '../components/RequestPartnershipModal'
import FilterSelect from '../components/FilterSelect'
import ExpandableText from '../components/ExpandableText'

function initials(name) {
  return (name || '')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
    </div>
  )
}

const inputClass =
  'w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green/30 focus:border-ps-green transition'

function BusinessProfilePage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { t, language } = useLanguage()
  const labelKey = language === 'ar' ? 'name_ar' : 'name_en'

  const [business, setBusiness] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | not-found | error
  const [requestStatus, setRequestStatus] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [copied, setCopied] = useState('')

  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState(null)
  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    async function load() {
      const { data, error } = await getBusinessById(id)
      if (error) return setStatus('error')
      if (!data) return setStatus('not-found')

      setBusiness(data)
      setStatus('ready')

      if (user && user.id !== data.id) {
        const { data: existing } = await getRequestBetween(user.id, data.id)
        if (existing) setRequestStatus(existing.status)
      }

      if (user && user.id === data.id) {
        const [{ data: cats }, { data: locs }] = await Promise.all([
          supabase.from('categories').select('id, name_en, name_ar').order('name_en'),
          supabase.from('locations').select('id, name_en, name_ar').order('name_en'),
        ])
        setCategories(cats || [])
        setLocations(locs || [])
      }
    }
    load()
  }, [id, user])

  async function handleSendRequest(message) {
    const { error } = await sendPartnershipRequest(user.id, business.id, message)
    if (!error) setRequestStatus('pending')
    return { error }
  }

  async function handleCopy(field, value) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(field)
      setTimeout(() => setCopied(''), 1500)
    } catch {
      // ignore
    }
  }

  function startEditing() {
    setEditForm({
      name: business.name,
      brand_name: business.brand_name,
      description: business.description,
      category_id: business.categories?.id || '',
      location_id: business.locations?.id || '',
      link: business.link || '',
      phone_whatsapp: business.phone_whatsapp,
      show_phone: business.show_phone,
    })
    setSaveError('')
    setEditing(true)
  }

  function updateEditField(field, value) {
    setEditForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaveError('')

    if (!editForm.phone_whatsapp.trim()) {
      setSaveError('Phone/WhatsApp number is required.')
      return
    }
    if (!editForm.category_id || !editForm.location_id) {
      setSaveError('Please choose a category and a location.')
      return
    }

    setSaving(true)
    const { data, error } = await updateBusinessProfile(user.id, {
      name: editForm.name,
      brand_name: editForm.brand_name,
      description: editForm.description,
      category_id: editForm.category_id,
      location_id: editForm.location_id,
      link: editForm.link || null,
      phone_whatsapp: editForm.phone_whatsapp,
      show_phone: editForm.show_phone,
    })
    setSaving(false)

    if (error) {
      setSaveError(error.message)
      return
    }

    setBusiness(data)
    setEditing(false)
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50">
        <TopNav active="profile" />
        <p className="max-w-2xl mx-auto px-4 py-10 text-sm text-gray-500">{t('dashboard_loading')}</p>
      </div>
    )
  }

  if (status === 'not-found') {
    return (
      <div className="min-h-screen bg-gray-50">
        <TopNav active="profile" />
        <div className="max-w-2xl mx-auto px-4 py-10 text-center">
          <h1 className="text-xl font-semibold text-ps-black">{t('profile_not_found_title')}</h1>
          <p className="mt-2 text-gray-600">{t('profile_not_found_body')}</p>
          <Link to="/dashboard" className="mt-4 inline-block text-sm font-medium text-ps-green underline">
            {t('profile_back_to_businesses')}
          </Link>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gray-50">
        <TopNav active="profile" />
        <p className="max-w-2xl mx-auto px-4 py-10 text-sm text-ps-red">{t('profile_error')}</p>
      </div>
    )
  }

  const { brand_name, name, description, categories: cat, locations: loc, phone_whatsapp, show_phone, email, link } = business
  const isOwnProfile = user?.id === business.id
  const canSeePhone = show_phone || isOwnProfile
  const whatsappHref = `https://wa.me/${phone_whatsapp.replace(/[^0-9]/g, '')}`

  return (
    <div className="min-h-screen bg-gray-50">
      <TopNav active="profile" />

      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="rounded-2xl bg-white shadow-sm border border-gray-200 overflow-hidden">
          <div className="flag-accent" />

          {!editing ? (
            <div className="p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 shrink-0 rounded-full bg-ps-black text-white flex items-center justify-center text-xl font-bold">
                  {initials(brand_name)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h1 className="text-2xl font-extrabold text-ps-black break-words">{brand_name}</h1>
                      <p className="text-sm text-gray-500">{name}</p>
                    </div>
                    {cat && (
                      <span className="shrink-0 rounded-full bg-ps-green/10 px-3 py-1 text-xs font-semibold text-ps-green-dark">
                        {cat[labelKey]}
                      </span>
                    )}
                  </div>
                </div>
              </div>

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
                <div className="rounded-lg bg-gray-50 px-3.5 py-3">
                  <p className="text-gray-400 text-xs font-medium">{t('profile_location_label')}</p>
                  <p className="font-semibold text-gray-900 mt-0.5">📍 {loc?.[labelKey]}</p>
                </div>

                {canSeePhone && (
                  <div className="rounded-lg bg-gray-50 px-3.5 py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-gray-400 text-xs font-medium">{t('profile_phone_label')}</p>
                      <p className="font-semibold text-gray-900 mt-0.5" dir="ltr">{phone_whatsapp}</p>
                    </div>
                    <button
                      onClick={() => handleCopy('phone', phone_whatsapp)}
                      className="text-xs font-semibold text-ps-green hover:text-ps-green-dark shrink-0"
                    >
                      {copied === 'phone' ? t('card_copied') : t('card_copy')}
                    </button>
                  </div>
                )}

                <div className="rounded-lg bg-gray-50 px-3.5 py-3 flex items-center justify-between gap-2 sm:col-span-2">
                  <div className="min-w-0">
                    <p className="text-gray-400 text-xs font-medium">{t('profile_email_label')}</p>
                    <p className="font-semibold text-gray-900 mt-0.5 truncate" dir="ltr">{email}</p>
                  </div>
                  <button
                    onClick={() => handleCopy('email', email)}
                    className="text-xs font-semibold text-ps-green hover:text-ps-green-dark shrink-0"
                  >
                    {copied === 'email' ? t('card_copied') : t('card_copy')}
                  </button>
                </div>

                {link && (
                  <div className="rounded-lg bg-gray-50 px-3.5 py-3 sm:col-span-2">
                    <p className="text-gray-400 text-xs font-medium">{t('profile_link_label')}</p>
                    <a
                      href={link}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-ps-green-dark underline break-all"
                      dir="ltr"
                    >
                      {link}
                    </a>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {isOwnProfile && (
                  <button
                    onClick={startEditing}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    {t('profile_edit')}
                  </button>
                )}

                {!isOwnProfile && canSeePhone && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg bg-ps-green px-4 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark"
                  >
                    {t('card_message_whatsapp')}
                  </a>
                )}

                {!isOwnProfile && user && requestStatus === null && (
                  <button
                    onClick={() => setModalOpen(true)}
                    className="rounded-lg border border-ps-red px-4 py-2.5 text-sm font-semibold text-ps-red hover:bg-ps-red/5"
                  >
                    {t('card_request_partnership')}
                  </button>
                )}
                {!isOwnProfile && requestStatus === 'pending' && (
                  <span className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-700">
                    {t('card_request_pending')}
                  </span>
                )}
                {!isOwnProfile && requestStatus === 'accepted' && (
                  <span className="rounded-lg border border-ps-green bg-ps-green/10 px-4 py-2.5 text-sm font-semibold text-ps-green-dark">
                    {t('card_partnership_accepted')}
                  </span>
                )}
                {!isOwnProfile && requestStatus === 'declined' && (
                  <span className="rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-500">
                    {t('card_request_declined')}
                  </span>
                )}
                {!isOwnProfile && !user && (
                  <Link
                    to="/login"
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                  >
                    {t('profile_login_to_request')}
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-ps-black">{t('profile_edit')}</h1>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="text-sm font-medium text-gray-400 hover:text-gray-600"
                >
                  {t('profile_cancel')}
                </button>
              </div>

              <Field label={t('register_name_label')}>
                <input
                  required
                  value={editForm.name}
                  onChange={(e) => updateEditField('name', e.target.value)}
                  className={inputClass}
                />
              </Field>

              <Field label={t('register_brand_label')}>
                <input
                  required
                  value={editForm.brand_name}
                  onChange={(e) => updateEditField('brand_name', e.target.value)}
                  className={inputClass}
                />
              </Field>

              <Field label={t('register_description_label')}>
                <textarea
                  required
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => updateEditField('description', e.target.value)}
                  className={inputClass}
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label={t('register_category_label')}>
                  <FilterSelect
                    value={editForm.category_id}
                    onChange={(e) => updateEditField('category_id', e.target.value)}
                    options={categories}
                    placeholder={t('register_select_placeholder')}
                    labelKey={labelKey}
                  />
                </Field>
                <Field label={t('register_location_label')}>
                  <FilterSelect
                    value={editForm.location_id}
                    onChange={(e) => updateEditField('location_id', e.target.value)}
                    options={locations}
                    placeholder={t('register_select_placeholder')}
                    labelKey={labelKey}
                  />
                </Field>
              </div>

              <Field label={t('register_link_label')}>
                <input
                  value={editForm.link}
                  onChange={(e) => updateEditField('link', e.target.value)}
                  placeholder="https://..."
                  className={inputClass}
                  dir="ltr"
                />
              </Field>

              <Field label={t('register_phone_label')}>
                <input
                  required
                  value={editForm.phone_whatsapp}
                  onChange={(e) => updateEditField('phone_whatsapp', e.target.value)}
                  className={inputClass}
                  dir="ltr"
                />
                <label className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={editForm.show_phone}
                    onChange={(e) => updateEditField('show_phone', e.target.checked)}
                    className="rounded border-gray-300 text-ps-green focus:ring-ps-green"
                  />
                  {t('register_show_phone_label')}
                </label>
              </Field>

              <Field label={t('register_email_label')}>
                <input
                  value={email}
                  disabled
                  dir="ltr"
                  className={`${inputClass} bg-gray-50 text-gray-400 cursor-not-allowed`}
                />
              </Field>

              {saveError && <p className="text-sm text-ps-red">{saveError}</p>}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-ps-green px-5 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark disabled:opacity-50"
                >
                  {saving ? t('profile_saving') : t('profile_save')}
                </button>
              </div>
            </form>
          )}
        </div>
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

export default BusinessProfilePage
