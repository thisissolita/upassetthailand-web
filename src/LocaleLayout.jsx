// Root layout for the Thai, Chinese, Russian and Myanmar websites.
import { SITE, FONTS } from './site';
import Schema from './Schema';
import { agency } from './schemas';
import { Analytics } from './Analytics';
import { HTML_LANG, OG_LOCALE, t } from './i18n';
import './site.css';

export function localeMetadata(locale) {
  return {
    metadataBase: new URL(SITE),
    description: t(locale, 'Exclusive real estate agency for Bangkok and Phuket. Each property measured on price, rental yield and ownership, for Thai and foreign buyers.'),
    openGraph: { siteName: 'UP Asset Thailand', locale: OG_LOCALE[locale], images: ['/images/xim-tower.jpg'] },
    icons: { icon: '/icon.svg' },
  };
}

const EXTRA_FONTS = {
  my: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Myanmar:wght@400;500;600&display=swap',
};

export default function LocaleLayout({ locale, children }) {
  return (
    <html lang={HTML_LANG[locale]}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONTS} />
        {EXTRA_FONTS[locale] && <link rel="stylesheet" href={EXTRA_FONTS[locale]} />}
        <Schema data={agency} />
      </head>
      <body style={{ margin: 0, background: '#0A0A0B' }}>{children}<Analytics /></body>
    </html>
  );
}
