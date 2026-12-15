// Languages of the website. Each language file maps the English text to its translation.
import th from './th.json';
import zh from './zh.json';
import ru from './ru.json';
import my from './my.json';

export const LOCALES = ['en', 'th', 'zh', 'ru', 'my'];
export const PREFIX = { en: '', th: '/th', zh: '/zh', ru: '/ru', my: '/my' };
export const HTML_LANG = { en: 'en', th: 'th', zh: 'zh-Hans', ru: 'ru', my: 'my' };
export const OG_LOCALE = { en: 'en_US', th: 'th_TH', zh: 'zh_CN', ru: 'ru_RU', my: 'my_MM' };
const DICTS = { th, zh, ru, my };
export const t = (locale, en) => (locale === 'en' ? en : (DICTS[locale] && DICTS[locale][en]) || en);
export const localePath = (locale, route) => (PREFIX[locale] + (route === '/' ? '' : route)) || '/';
