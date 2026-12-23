import { getSite } from '@/features/home/store';
import { Block, Footer, Header } from '@/features/home/view';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { logo, sections, header, footer } = await getSite();
  return (<><Header menu={header} logo={logo} /><main>{sections.map(s => <Block key={s.id} s={s} />)}</main><Footer menu={footer} logo={logo} /></>);
}
