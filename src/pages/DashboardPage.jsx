import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { ensureBusinessProfile } from '../lib/auth'
import { supabase } from '../lib/supabaseClient'
import { listPublishedBusinesses } from '../lib/businesses'
import { getOutgoingRequests } from '../lib/partnerships'
import BusinessCard from '../components/BusinessCard'
import TopNav from '../components/TopNav'
import FilterSelect from '../components/FilterSelect'

function getCountKey(count, language) {
  if (count === 0) return 'dashboard_count_zero'
  if (count === 1) return 'dashboard_count_one'
  if (language === 'ar') {
    if (count === 2) return 'dashboard_count_two'
    if (count >= 3 && count <= 10) return 'dashboard_count_few'
    return 'dashboard_count_many'
  }
  return 'dashboard_count_other'
}

function DashboardPage() {
  const { user } = useAuth()
  const { t, language } = useLanguage()
  const labelKey = language === 'ar' ? 'name_ar' : 'name_en'
  const [setupStatus, setSetupStatus] = useState('checking') // checking | ready | error
  const [setupMessage, setSetupMessage] = useState('')

  const [businesses, setBusinesses] = useState([])
  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])
  const [categoryFilter, setCategoryFilter] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [loadingList, setLoadingList] = useState(true)
  const [requestStatusMap, setRequestStatusMap] = useState({})

  useEffect(() => {
    async function setup() {
      if (!user) return
      const { error } = await ensureBusinessProfile(user)
      if (error) {
        setSetupStatus('error')
        setSetupMessage(error.message)
        return
      }
      setSetupStatus('ready')
      await loadDirectory()
    }
    setup()
  }, [user])

  async function loadDirectory() {
    setLoadingList(true)
    const [{ data: biz }, { data: cats }, { data: locs }, { data: outgoing }] = await Promise.all([
      listPublishedBusinesses(),
      supabase.from('categories').select('id, name_en, name_ar').order('name_en'),
      supabase.from('locations').select('id, name_en, name_ar').order('name_en'),
      getOutgoingRequests(user.id),
    ])
    setBusinesses(biz || [])
    setCategories(cats || [])
    setLocations(locs || [])

    const map = {}
    for (const req of outgoing || []) {
      map[req.recipient.id] = req.status
    }
    setRequestStatusMap(map)

    setLoadingList(false)
  }

  function handleRequestSent(businessId) {
    setRequestStatusMap((prev) => ({ ...prev, [businessId]: 'pending' }))
  }

  const filtered = businesses.filter((b) => {
    if (user && b.id === user.id) return false
    if (categoryFilter && b.categories?.id !== categoryFilter) return false
    if (locationFilter && b.locations?.id !== locationFilter) return false
    return true
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <TopNav active="dashboard" />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {setupStatus === 'checking' && (
          <p className="text-sm text-gray-500">{t('dashboard_setting_up')}</p>
        )}
        {setupStatus === 'error' && (
          <p className="text-sm text-ps-red">{setupMessage}</p>
        )}

        {setupStatus === 'ready' && (
          <>
            <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-5 flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-ps-black">{t('dashboard_title')}</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  {t(getCountKey(filtered.length, language), { count: filtered.length })}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <FilterSelect
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  options={categories}
                  placeholder={t('dashboard_all_categories')}
                  labelKey={labelKey}
                />

                <FilterSelect
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  options={locations}
                  placeholder={t('dashboard_all_locations')}
                  labelKey={labelKey}
                />

                {(categoryFilter || locationFilter) && (
                  <button
                    onClick={() => {
                      setCategoryFilter('')
                      setLocationFilter('')
                    }}
                    className="text-sm text-gray-500 underline hover:text-gray-700"
                  >
                    {t('dashboard_clear')}
                  </button>
                )}
              </div>
            </div>

            {loadingList ? (
              <p className="mt-6 text-sm text-gray-500">{t('dashboard_loading')}</p>
            ) : filtered.length === 0 ? (
              <p className="mt-6 text-sm text-gray-500">{t('dashboard_no_results')}</p>
            ) : (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filtered.map((b) => (
                  <BusinessCard
                    key={b.id}
                    business={b}
                    requestStatus={requestStatusMap[b.id]}
                    onRequestSent={handleRequestSent}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default DashboardPage
