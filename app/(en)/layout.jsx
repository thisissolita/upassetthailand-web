import { SITE, FONTS } from '@/src/site';
import Schema from '@/src/Schema';
import { agency } from '@/src/schemas';
import { Analytics } from '@/src/Analytics';
import '@/src/site.css';

export const metadata = {
  metadataBase: new URL(SITE),
  title: 'UP Asset Thailand · Exclusive property in Bangkok and Phuket',
  description: 'Exclusive real estate agency for Bangkok and Phuket. Each property measured on price, rental yield and ownership, for Thai and foreign buyers.',
  openGraph: { siteName: 'UP Asset Thailand', type: 'website', images: ['/images/xim-tower.jpg'] },
  icons: { icon: '/icon.svg' },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0A0A0B' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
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
