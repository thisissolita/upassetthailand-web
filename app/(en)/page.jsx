import data from '@/src/generated/home.json';
import Page from '@/src/pages-client/Home';

export const metadata = { title: { absolute: 'UP Asset Thailand · Exclusive property in Bangkok and Phuket' }, alternates: { canonical: '/', languages: { en: '/', th: '/th' } } };

export default function Route() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: data.css }} />
      
      <Page />
    </>
  );
}
