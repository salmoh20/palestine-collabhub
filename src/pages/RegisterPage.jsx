import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { signUpWithProfile } from '../lib/auth'
import { useLanguage } from '../context/LanguageContext'
import FilterSelect from '../components/FilterSelect'
import LanguageToggle from '../components/LanguageToggle'

function RegisterPage() {
  const { t, language } = useLanguage()
  const labelKey = language === 'ar' ? 'name_ar' : 'name_en'

  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])

  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    brand_name: '',
    description: '',
    category_id: '',
    location_id: '',
    link: '',
    phone_whatsapp: '',
    show_phone: true,
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    async function loadLookups() {
      const [{ data: cats }, { data: locs }] = await Promise.all([
        supabase.from('categories').select('id, name_en, name_ar').order('name_en'),
        supabase.from('locations').select('id, name_en, name_ar').order('name_en'),
      ])
      setCategories(cats || [])
      setLocations(locs || [])
    }
    loadLookups()
  }, [])

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (!form.phone_whatsapp.trim()) {
      setError('Phone/WhatsApp number is required.')
      return
    }
    if (!form.category_id || !form.location_id) {
      setError('Please choose a category and a location.')
      return
    }

    setLoading(true)
    const { error: signUpError } = await signUpWithProfile({
      email: form.email,
      password: form.password,
      profile: {
        name: form.name,
        brand_name: form.brand_name,
        description: form.description,
        category_id: form.category_id,
        location_id: form.location_id,
        link: form.link,
        phone_whatsapp: form.phone_whatsapp,
        show_phone: form.show_phone,
      },
    })
    setLoading(false)

    if (signUpError) {
      setError(signUpError.message)
      return
    }

    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-sm text-center">
          <h1 className="text-2xl font-bold text-ps-black">{t('register_confirm_title')}</h1>
          <p className="mt-2 text-gray-600">
            {t('register_confirm_body', { email: form.email })}
          </p>
          <Link to="/login" className="mt-6 inline-block text-sm font-semibold text-ps-green underline">
            {t('register_go_to_login')}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6">
      <div className="max-w-lg mx-auto">
        <div className="flex justify-end mb-2">
          <LanguageToggle />
        </div>

        <h1 className="text-2xl font-bold text-ps-black text-center">{t('register_title')}</h1>
        <p className="mt-1 text-sm text-gray-600 text-center">{t('app_name')}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div>
            <label className="block text-sm font-medium text-gray-700">{t('register_name_label')}</label>
            <input
              required
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">{t('register_brand_label')}</label>
            <input
              required
              value={form.brand_name}
              onChange={(e) => updateField('brand_name', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">{t('register_description_label')}</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('register_category_label')}</label>
              <div className="mt-1">
                <FilterSelect
                  value={form.category_id}
                  onChange={(e) => updateField('category_id', e.target.value)}
                  options={categories}
                  placeholder={t('register_select_placeholder')}
                  labelKey={labelKey}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">{t('register_location_label')}</label>
              <div className="mt-1">
                <FilterSelect
                  value={form.location_id}
                  onChange={(e) => updateField('location_id', e.target.value)}
                  options={locations}
                  placeholder={t('register_select_placeholder')}
                  labelKey={labelKey}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">{t('register_link_label')}</label>
            <input
              value={form.link}
              onChange={(e) => updateField('link', e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">{t('register_phone_label')}</label>
            <input
              required
              value={form.phone_whatsapp}
              onChange={(e) => updateField('phone_whatsapp', e.target.value)}
              placeholder="+970 5..."
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
              dir="ltr"
            />
            <label className="mt-2 flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={form.show_phone}
                onChange={(e) => updateField('show_phone', e.target.checked)}
                className="rounded border-gray-300 text-ps-green focus:ring-ps-green"
              />
              {t('register_show_phone_label')}
            </label>
          </div>

          <hr className="border-gray-200" />

          <div>
            <label className="block text-sm font-medium text-gray-700">{t('register_email_label')}</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
              dir="ltr"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('register_password_label')}</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('register_confirm_password_label')}</label>
              <input
                type="password"
                required
                value={form.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ps-green"
              />
            </div>
          </div>

          {error && <p className="text-sm text-ps-red">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-ps-green px-3 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark disabled:opacity-50"
          >
            {loading ? t('register_submitting') : t('register_submit')}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          {t('register_have_account')}{' '}
          <Link to="/login" className="font-semibold text-ps-green underline">
            {t('register_login_link')}
          </Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterPage
