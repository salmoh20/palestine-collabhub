import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { listApprovedBusinesses } from '../lib/businesses'
import { useLanguage } from '../context/LanguageContext'
import PublicNav from '../components/PublicNav'
import FilterSelect from '../components/FilterSelect'
import BusinessCard from '../components/BusinessCard'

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

function HomePage() {
  const { t, language } = useLanguage()
  const labelKey = language === 'ar' ? 'name_ar' : 'name_en'

  const [businesses, setBusinesses] = useState([])
  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])
  const [categoryFilter, setCategoryFilter] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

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

  useEffect(() => {
    const handle = setTimeout(loadBusinesses, 250) // debounce search typing
    return () => clearTimeout(handle)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryFilter, locationFilter, search])

  async function loadBusinesses() {
    setLoading(true)
    const { data } = await listApprovedBusinesses({
      categoryId: categoryFilter || undefined,
      locationId: locationFilter || undefined,
      search,
    })
    setBusinesses(data || [])
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicNav />

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-5">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-ps-black">{t('nav_home')}</h1>
              <p className="text-sm text-gray-500 mt-0.5">{t(getCountKey(businesses.length, language), { count: businesses.length })}</p>
            </div>
            <Link
              to="/add"
              className="rounded-lg bg-ps-green px-4 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark"
            >
              {t('nav_add_business')}
            </Link>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('home_search_placeholder')}
              className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ps-green/30 focus:border-ps-green"
            />
            <div className="flex flex-wrap gap-3">
              <FilterSelect
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                options={categories}
                placeholder={t('home_all_categories')}
                labelKey={labelKey}
              />
              <FilterSelect
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                options={locations}
                placeholder={t('home_all_locations')}
                labelKey={labelKey}
              />
              {(categoryFilter || locationFilter || search) && (
                <button
                  onClick={() => {
                    setCategoryFilter('')
                    setLocationFilter('')
                    setSearch('')
                  }}
                  className="text-sm text-gray-500 underline hover:text-gray-700"
                >
                  {t('home_clear')}
                </button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-gray-500">{t('home_loading')}</p>
        ) : businesses.length === 0 ? (
          <p className="mt-6 text-sm text-gray-500">{t('home_no_results')}</p>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {businesses.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default HomePage
