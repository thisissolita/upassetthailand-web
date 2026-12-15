import { SITE, FONTS } from '@/src/site';
import Schema from '@/src/Schema';
import { agency } from '@/src/schemas';
import { Analytics } from '@/src/Analytics';

export const metadata = {
  metadataBase: new URL(SITE),
  title: 'UP Asset Thailand · อสังหาฯ Exclusive กรุงเทพฯ และภูเก็ต',
  description: 'ตัวแทนอสังหาริมทรัพย์ Exclusive ในกรุงเทพฯ และภูเก็ต วัดทุกโครงการด้วยราคา ผลตอบแทนค่าเช่า และกรรมสิทธิ์',
  alternates: { canonical: '/th', languages: { en: '/', th: '/th' } },
  openGraph: { siteName: 'UP Asset Thailand', locale: 'th_TH', images: ['/images/xim-tower.jpg'] },
  icons: { icon: '/icon.svg' },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0A0A0B' };

export default function ThaiLayout({ children }) {
  return (
    <html lang="th">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONTS} />
        <Schema data={agency} />
      </head>
      <body style={{ margin: 0, background: '#0A0A0B' }}>{children}<Analytics /></body>
    </html>
  );
}
