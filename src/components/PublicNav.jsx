import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import LanguageToggle from './LanguageToggle'

function PublicNav() {
  const { t } = useLanguage()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const linkClass = (path) =>
    `text-sm font-semibold transition ${
      location.pathname === path ? 'text-ps-green' : 'text-gray-300 hover:text-white'
    }`

  return (
    <header className="sticky top-0 z-40 bg-ps-black shadow-md">
      <div className="flag-accent" />
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
        <Link to="/" className="font-extrabold text-white tracking-tight text-[15px]">
          {t('app_name')}
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link to="/" className={linkClass('/')}>
            {t('nav_home')}
          </Link>
          <Link
            to="/edit"
            className="rounded-lg border border-gray-500 px-3.5 py-1.5 text-sm font-semibold text-gray-200 hover:border-ps-green hover:text-ps-green"
          >
            {t('nav_edit_business')}
          </Link>
          <Link
            to="/add"
            className="rounded-lg bg-ps-green px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-ps-green-dark"
          >
            {t('nav_add_business')}
          </Link>
          <LanguageToggle className="!text-gray-400 hover:!text-ps-green" />
        </nav>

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

      {menuOpen && (
        <nav className="md:hidden border-t border-white/10 bg-ps-black px-4 py-3 flex flex-col gap-3.5">
          <Link to="/" className={linkClass('/')} onClick={() => setMenuOpen(false)}>
            {t('nav_home')}
          </Link>
          <Link
            to="/edit"
            className="rounded-lg border border-gray-500 px-3.5 py-2 text-sm font-semibold text-gray-200 text-center"
            onClick={() => setMenuOpen(false)}
          >
            {t('nav_edit_business')}
          </Link>
          <Link
            to="/add"
            className="rounded-lg bg-ps-green px-3.5 py-2 text-sm font-semibold text-white text-center hover:bg-ps-green-dark"
            onClick={() => setMenuOpen(false)}
          >
            {t('nav_add_business')}
          </Link>
          <div className="pt-1 border-t border-white/10 mt-1">
            <LanguageToggle className="!text-gray-400 hover:!text-ps-green" />
          </div>
        </nav>
      )}
    </header>
  )
}

export default PublicNav
