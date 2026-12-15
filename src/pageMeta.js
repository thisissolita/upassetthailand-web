// Page titles, descriptions and language links for search engines, in every language.
import Schema from './Schema';
import { xim } from './schemas';
import { LOCALES, OG_LOCALE, t, localePath } from './i18n';

const SITE_NAME = 'UP Asset Thailand';
export const PAGES = {
  home: { route: '/', title: 'UP Asset Thailand · Exclusive property in Bangkok and Phuket', description: 'Exclusive real estate agency for Bangkok and Phuket. Each property measured on price, rental yield and ownership, for Thai and foreign buyers.', absolute: true },
  xim: { route: '/projects/xim-rama-3-suksawat', title: 'XIM Rama 3 – Suksawat · Exclusive condo by the Chao Phraya', description: 'XIM Rama 3 – Suksawat: finished 38-floor condo on the Chao Phraya bend, 150 m from the Purple Line South. 1–2 bed, Xtra Loft and penthouse, 24–220 sqm. Exclusive with UP Asset Thailand.' },
  calculator: { route: '/calculator', title: 'ROI and rental yield calculator for Thai condos', description: 'Work out gross and net rental yield, cash flow with a Thai mortgage and total return after selling, with Thai fees and taxes included.' },
  contact: { route: '/contact', title: 'Contact', description: 'Talk to UP Asset Thailand on LINE @upassetthailand, by phone or with our enquiry form.' },
  privacy: { route: '/privacy', title: 'Privacy notice (PDPA)', description: 'How UP Asset Thailand collects, uses and protects your personal data under Thailand’s PDPA.' },
};

export function pageMetadata(key, locale) {
  const p = PAGES[key];
  const title = t(locale, p.title);
  const languages = Object.fromEntries(LOCALES.map((l) => [l === 'zh' ? 'zh-Hans' : l, localePath(l, p.route)]));
  languages['x-default'] = p.route;
  return {
    title: p.absolute || key === 'home' ? { absolute: title } : title + ' · ' + SITE_NAME,
    description: t(locale, p.description),
    alternates: { canonical: localePath(locale, p.route), languages },
    openGraph: { title, description: t(locale, p.description), locale: OG_LOCALE[locale], siteName: SITE_NAME, images: ['/images/xim-tower.jpg'], type: 'website' },
  };
}

export function PageExtras({ page }) {
  return page === 'xim' ? <Schema data={xim} /> : null;
}
