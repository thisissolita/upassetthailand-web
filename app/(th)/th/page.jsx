import data from '@/src/generated/home-th.json';
import Page from '@/src/pages-client/HomeTh';



export default function Route() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: data.css }} />
      
      <Page />
    </>
  );
}
