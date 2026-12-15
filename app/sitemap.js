import { PAGES } from '@/src/pageMeta';
import { LOCALES, localePath } from '@/src/i18n';

const SITE = 'https://upassetthailand.com';
const PRIORITY = { home: 1, xim: 0.9, calculator: 0.7, contact: 0.6, privacy: 0.2 };

export default function sitemap() {
  const now = new Date();
  const out = [];
  for (const [key, p] of Object.entries(PAGES)) {
    const languages = Object.fromEntries(LOCALES.map((l) => [l === 'zh' ? 'zh-Hans' : l, SITE + localePath(l, p.route)]));
    for (const l of LOCALES) out.push({ url: SITE + localePath(l, p.route), lastModified: now, priority: l === 'en' ? PRIORITY[key] : Math.max(0.1, PRIORITY[key] - 0.1), alternates: { languages } });
  }
  return out;
}
