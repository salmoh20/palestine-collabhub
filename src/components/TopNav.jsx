import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { signOut } from '../lib/auth'
import LanguageToggle from './LanguageToggle'

function TopNav({ active }) {
  const { user } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleLogout() {
    await signOut()
    navigate('/login')
  }

  const linkClass = (key) =>
    `text-sm font-semibold transition ${
      active === key ? 'text-ps-green' : 'text-gray-300 hover:text-white'
    }`

  return (
    <header className="sticky top-0 z-40 bg-ps-black shadow-md">
      <div className="flag-accent" />
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
        <Link to="/dashboard" className="font-extrabold text-white tracking-tight text-[15px]">
          {t('app_name')}
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6">
          <Link to="/dashboard" className={linkClass('dashboard')}>
            {t('nav_businesses')}
          </Link>
          <Link to={`/business/${user?.id}`} className={linkClass('profile')}>
            {t('nav_profile')}
          </Link>
          <Link to="/inbox" className={linkClass('inbox')}>
            {t('nav_inbox')}
          </Link>
          <LanguageToggle className="!text-gray-400 hover:!text-ps-green" />
          <button onClick={handleLogout} className="text-sm font-semibold text-gray-500 hover:text-ps-red transition">
            {t('nav_logout')}
          </button>
        </nav>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="md:hidden text-white p-1.5 -me-1.5"
          aria-label="Menu"
        >
          {menuOpen ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile dropdown nav */}
      {menuOpen && (
        <nav className="md:hidden border-t border-white/10 bg-ps-black px-4 py-3 flex flex-col gap-3.5">
          <Link to="/dashboard" className={linkClass('dashboard')} onClick={() => setMenuOpen(false)}>
            {t('nav_businesses')}
          </Link>
          <Link to={`/business/${user?.id}`} className={linkClass('profile')} onClick={() => setMenuOpen(false)}>
            {t('nav_profile')}
          </Link>
          <Link to="/inbox" className={linkClass('inbox')} onClick={() => setMenuOpen(false)}>
            {t('nav_inbox')}
          </Link>
          <div className="flex items-center justify-between pt-1 border-t border-white/10 mt-1">
            <LanguageToggle className="!text-gray-400 hover:!text-ps-green" />
            <button onClick={handleLogout} className="text-sm font-semibold text-gray-500 hover:text-ps-red transition">
              {t('nav_logout')}
            </button>
          </div>
        </nav>
      )}
    </header>
  )
}

export default TopNav
