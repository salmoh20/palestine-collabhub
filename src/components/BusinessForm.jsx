import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useLanguage } from '../context/LanguageContext'
import FilterSelect from './FilterSelect'

const OTHER_SENTINEL = '__other__'

export default function BusinessForm({ initialValues, onSubmit, submitLabel, submittingLabel, submitting, error }) {
  const { t, language } = useLanguage()
  const labelKey = language === 'ar' ? 'name_ar' : 'name_en'

  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])

  const [form, setForm] = useState({
    name: '',
    brand_name: '',
    description: '',
    category_id: '',
    category_custom: '',
    location_ids: [],
    email: '',
    phone: '',
    whatsapp: '',
    website: '',
    facebook_handle: '',
    instagram_handle: '',
    tiktok_handle: '',
    ...initialValues,
  })

  const [localError, setLocalError] = useState('')

  useEffect(() => {
    async function load() {
      const [{ data: cats }, { data: locs }] = await Promise.all([
        supabase.from('categories').select('id, name_en, name_ar').order('name_en'),
        supabase.from('locations').select('id, name_en, name_ar').order('name_en'),
      ])
      setCategories(cats || [])
      setLocations(locs || [])
    }
    load()
  }, [])

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function toggleLocation(id) {
    setForm((prev) => ({
      ...prev,
      location_ids: prev.location_ids.includes(id)
        ? prev.location_ids.filter((x) => x !== id)
        : [...prev.location_ids, id],
    }))
  }

  const categoryOptions = [...categories, { id: OTHER_SENTINEL, name_en: t('add_category_other_option'), name_ar: t('add_category_other_option') }]
  const isOtherCategory = form.category_id === OTHER_SENTINEL

  function handleSubmit(e) {
    e.preventDefault()
    setLocalError('')

    if (!form.name.trim() || !form.brand_name.trim() || !form.description.trim() || (!form.category_id)) {
      setLocalError(t('add_error_required'))
      return
    }
    if (form.location_ids.length === 0) {
      setLocalError(t('add_error_location'))
      return
    }

    const payload = {
      name: form.name,
      brand_name: form.brand_name,
      description: form.description,
      category_id: isOtherCategory ? null : form.category_id,
      category_custom: isOtherCategory ? form.category_custom : null,
      location_ids: form.location_ids,
      email: form.email || null,
      phone: form.phone || null,
      whatsapp: form.whatsapp || null,
      website: form.website || null,
      facebook_handle: form.facebook_handle || null,
      instagram_handle: form.instagram_handle || null,
      tiktok_handle: form.tiktok_handle || null,
    }

    onSubmit(payload)
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green'

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <div>
        <label className="block text-sm font-medium text-gray-700">{t('add_name_label')}</label>
        <input
          value={form.name}
          onChange={(e) => updateField('name', e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">{t('add_brand_label')}</label>
        <input
          value={form.brand_name}
          onChange={(e) => updateField('brand_name', e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">{t('add_description_label')}</label>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => updateField('description', e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">{t('add_category_label')}</label>
        <div className="mt-1">
          <FilterSelect
            value={form.category_id}
            onChange={(e) => updateField('category_id', e.target.value)}
            options={categoryOptions}
            placeholder={t('select_placeholder')}
            labelKey={labelKey === 'name_ar' ? 'name_ar' : 'name_en'}
          />
        </div>
        {isOtherCategory && (
          <input
            value={form.category_custom}
            onChange={(e) => updateField('category_custom', e.target.value)}
            placeholder={t('add_category_other_placeholder')}
            className={inputClass}
          />
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">{t('add_location_label')}</label>
        <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {locations.map((loc) => (
            <label
              key={loc.id}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer transition ${
                form.location_ids.includes(loc.id)
                  ? 'border-ps-green bg-ps-green/5 text-ps-green-dark font-medium'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <input
                type="checkbox"
                checked={form.location_ids.includes(loc.id)}
                onChange={() => toggleLocation(loc.id)}
                className="rounded border-gray-300 text-ps-green focus:ring-ps-green"
              />
              <span className="truncate">{loc[labelKey]}</span>
            </label>
          ))}
        </div>
      </div>

      <hr className="border-gray-200" />
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{t('add_contact_section')}</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700">{t('add_email_label')}</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            dir="ltr"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">{t('add_phone_label')}</label>
          <input
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            dir="ltr"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">{t('add_whatsapp_label')}</label>
          <input
            value={form.whatsapp}
            onChange={(e) => updateField('whatsapp', e.target.value)}
            dir="ltr"
            className={inputClass}
          />
        </div>
      </div>

      <hr className="border-gray-200" />
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{t('add_links_section')}</p>

      <div>
        <label className="block text-sm font-medium text-gray-700">{t('add_website_label')}</label>
        <input
          value={form.website}
          onChange={(e) => updateField('website', e.target.value)}
          placeholder="https://..."
          dir="ltr"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700">{t('add_facebook_label')}</label>
          <input
            value={form.facebook_handle}
            onChange={(e) => updateField('facebook_handle', e.target.value)}
            dir="ltr"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">{t('add_instagram_label')}</label>
          <input
            value={form.instagram_handle}
            onChange={(e) => updateField('instagram_handle', e.target.value)}
            dir="ltr"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">{t('add_tiktok_label')}</label>
          <input
            value={form.tiktok_handle}
            onChange={(e) => updateField('tiktok_handle', e.target.value)}
            dir="ltr"
            className={inputClass}
          />
        </div>
      </div>

      {(localError || error) && <p className="text-sm text-ps-red">{localError || error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-ps-green px-3 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark disabled:opacity-50"
      >
        {submitting ? submittingLabel : submitLabel}
      </button>
    </form>
  )
}
