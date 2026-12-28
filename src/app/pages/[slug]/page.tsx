import { notFound } from 'next/navigation';
import { getSite } from '@/features/home/store';
import { Footer, Header } from '@/features/home/view';

export const dynamic = 'force-dynamic';

export default async function Policy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { pages, header, footer, logo } = await getSite();
  const page = pages.find(p => p.slug === slug);
  if (!page) notFound();
  return (<><Header menu={header} logo={logo} /><main className="shop-box"><h1>{page.title}</h1><p className="policy">{page.body}</p></main><Footer menu={footer} logo={logo} /></>);
}
