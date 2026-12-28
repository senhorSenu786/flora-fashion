import { CartView } from './view';
import { getSite } from '@/features/home/store';
import { Footer, Header } from '@/features/home/view';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const { header, footer, logo } = await getSite();
  return (<><Header menu={header} logo={logo} /><main><CartView /></main><Footer menu={footer} logo={logo} /></>);
}
