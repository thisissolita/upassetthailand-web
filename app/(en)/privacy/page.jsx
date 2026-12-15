import data from '@/src/generated/privacy.json';
import Page from '@/src/pages-client/Privacy';

export const metadata = { title: 'Privacy notice (PDPA)', alternates: { canonical: '/privacy' } };

export default function Route() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: data.css }} />
      
      <Page />
    </>
  );
}
