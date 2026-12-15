const SITE = 'https://upassetthailand.com';
export default function sitemap() {
  const now = new Date();
  return [
    { url: SITE + '/', lastModified: now, priority: 1, alternates: { languages: { en: SITE + '/', th: SITE + '/th' } } },
    { url: SITE + '/th', lastModified: now, priority: 0.9, alternates: { languages: { en: SITE + '/', th: SITE + '/th' } } },
    { url: SITE + '/projects/xim-rama-3-suksawat', lastModified: now, priority: 0.9 },
    { url: SITE + '/calculator', lastModified: now, priority: 0.7 },
    { url: SITE + '/contact', lastModified: now, priority: 0.6 },
    { url: SITE + '/privacy', lastModified: now, priority: 0.2 },
  ];
}
