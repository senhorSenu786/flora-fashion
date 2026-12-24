import { getSite } from '@/features/home/store';
import { Block, Footer, Header, resolve } from '@/features/home/view';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { logo, sections, collections, header, footer } = await getSite();
  return (<><Header menu={header} logo={logo} /><main>{sections.filter(s => !s.hidden).map(s => <Block key={s.id} s={resolve(s, collections)} />)}</main><Footer menu={footer} logo={logo} /></>);
}
