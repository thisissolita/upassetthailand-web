import data from '@/src/generated/calculator.json';
import Page from '@/src/pages-client/Calculator';

export const metadata = { title: 'ROI and rental yield calculator for Thai condos', description: 'Work out gross and net rental yield, cash flow with a Thai mortgage and total return after selling, with Thai fees and taxes included.', alternates: { canonical: '/calculator' } };

export default function Route() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: data.css }} />
      
      <Page />
    </>
  );
}
