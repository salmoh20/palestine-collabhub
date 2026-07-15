import { useLanguage } from '../context/LanguageContext'

function LanguageToggle({ className = '' }) {
  const { t, toggleLanguage } = useLanguage()

  return (
    <button
      onClick={toggleLanguage}
      className={`text-sm font-semibold text-gray-500 hover:text-ps-green transition ${className}`}
    >
      {t('lang_switch')}
    </button>
  )
}

export default LanguageToggle
