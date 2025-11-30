import { createContext, useContext, useState, useEffect } from 'react'
import { translations } from '../translations'

const LanguageContext = createContext()

export const useLanguage = () => {
    const context = useContext(LanguageContext)
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider')
    }
    return context
}

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(() => {
        // Get saved language from localStorage or default to English
        return localStorage.getItem('coinClashLanguage') || 'en'
    })

    useEffect(() => {
        // Save language preference to localStorage
        localStorage.setItem('coinClashLanguage', language)
    }, [language])

    const toggleLanguage = () => {
        setLanguage(prev => prev === 'en' ? 'ta' : 'en')
    }

    const t = (key) => {
        return translations[language][key] || key
    }

    const value = {
        language,
        setLanguage,
        toggleLanguage,
        t
    }

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    )
}
