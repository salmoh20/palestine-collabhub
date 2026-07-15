import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'

function HomePage() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <div className="flag-accent" />
      <div className="px-4 py-4 flex justify-end">
        <LanguageToggle />
      </div>
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-lg">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ps-black tracking-tight">
            {t('app_name')}
          </h1>
          <p className="mt-3 text-gray-600">{t('home_tagline')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="rounded-lg bg-ps-green px-5 py-2.5 text-sm font-semibold text-white hover:bg-ps-green-dark"
            >
              {t('home_register_cta')}
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
            >
              {t('home_login_cta')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage
