import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import common from './locales/ar/common.json';
import auth from './locales/ar/auth.json';
import hr from './locales/ar/hr.json';
import pos from './locales/ar/pos.json';
import tasks from './locales/ar/tasks.json';

i18n.use(initReactI18next).init({
  resources: {
    ar: {
      translation: { ...common, ...auth, ...hr, ...pos, ...tasks },
    },
  },
  lng: 'ar',
  fallbackLng: 'ar',
  interpolation: { escapeValue: false },
});

// Set document direction
document.documentElement.lang = 'ar';
document.documentElement.dir = 'rtl';

export default i18n;
