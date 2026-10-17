import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import es from './locales/es.json'

let idiomaGuardado = 'en'
try {
  idiomaGuardado = localStorage.getItem('idioma') || 'en'
} catch {
  idiomaGuardado = 'en'
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    es: { translation: es },
  },
  lng: idiomaGuardado,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
