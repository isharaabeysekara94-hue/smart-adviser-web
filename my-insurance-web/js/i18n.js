// d:\Soheily Creations\App\Insurance agent\my-insurance-web\js\i18n.js

document.addEventListener('DOMContentLoaded', () => {
    const langSelect = document.getElementById('lang-select');
    const mobileLangSelect = document.getElementById('mobile-lang-select');

    // Check local storage for language, default 'en'
    let currentLang = localStorage.getItem('app_lang') || 'en';

    if (langSelect) {
        langSelect.value = currentLang;
        langSelect.addEventListener('change', (e) => setLanguage(e.target.value));
    }

    if (mobileLangSelect) {
        mobileLangSelect.value = currentLang;
        mobileLangSelect.addEventListener('change', (e) => setLanguage(e.target.value));
    }

    setLanguage(currentLang);
});

function setLanguage(lang) {
    if (!window.i18nTranslations || !window.i18nTranslations[lang]) return;

    localStorage.setItem('app_lang', lang);

    // Sync both dropdowns if present
    const langSelect = document.getElementById('lang-select');
    const mobileLangSelect = document.getElementById('mobile-lang-select');
    if (langSelect) langSelect.value = lang;
    if (mobileLangSelect) mobileLangSelect.value = lang;

    // Set document lang attribute
    document.documentElement.lang = lang;

    // Translate all elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const translation = window.i18nTranslations[lang][key];

        if (translation) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = translation;
            } else if (el.hasAttribute('data-i18n-html')) {
                el.innerHTML = translation;
            } else {
                el.textContent = translation;
            }
        }
    });
}
