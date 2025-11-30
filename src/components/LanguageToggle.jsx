import { useLanguage } from '../context/LanguageContext'
import './LanguageToggle.css'

const LanguageToggle = () => {
    const { language, toggleLanguage } = useLanguage()

    return (
        <button
            className="language-toggle"
            onClick={toggleLanguage}
            aria-label="Toggle Language"
        >
            <span className="lang-icon">{language === 'en' ? '🇬🇧' : '🇮🇳'}</span>
            <span className="lang-text">{language === 'en' ? 'EN' : 'தமிழ்'}</span>
        </button>
    )
}

export default LanguageToggle
