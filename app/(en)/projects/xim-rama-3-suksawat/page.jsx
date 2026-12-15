import data from '@/src/generated/xim.json';
import Page from '@/src/pages-client/Xim';
import Schema from '@/src/Schema';
import { xim } from '@/src/schemas';

export const metadata = { title: 'XIM Rama 3 – Suksawat · Exclusive condo by the Chao Phraya', description: 'XIM Rama 3 – Suksawat: finished 38-floor condo on the Chao Phraya bend, 150 m from the Purple Line South. 1–2 bed, Xtra Loft and penthouse, 24–220 sqm. Exclusive with UP Asset Thailand.', alternates: { canonical: '/projects/xim-rama-3-suksawat' }, openGraph: { images: ['/images/xim-tower.jpg'] } };

export default function Route() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: data.css }} />
      <Schema data={xim} />
      <Page />
    </>
  );
}
