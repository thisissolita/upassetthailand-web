import data from '@/src/generated/contact.json';
import Page from '@/src/pages-client/Contact';

export const metadata = { title: 'Contact', description: 'Talk to UP Asset Thailand on LINE @upassetthailand, by phone or with our enquiry form.', alternates: { canonical: '/contact' } };

export default function Route() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: data.css }} />
      
      <Page />
    </>
  );
}
