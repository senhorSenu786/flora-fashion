import { notFound } from 'next/navigation';
import { slug } from '@/features/home/menu';
import { specRows } from '@/features/home/specs';
import { AddToCart } from '@/features/cart/cart';
import { Share } from './share';
import { Gallery } from './gallery';
import { getSite } from '@/features/home/store';
import { Footer, Header } from '@/features/home/view';

export const dynamic = 'force-dynamic';

export default async function Product({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ photo?: string }>;
}) {
  const { id } = await params;
  const { logo, sections, collections, header, footer } = await getSite();
  const section = [...sections, ...collections].find(s => s.type === 'products' && s.items.some(x => x.id === id));
  const item = section?.items.find(x => x.id === id);
  if (!section || !item) notFound();
  const photos = [item.image, ...item.images].filter(Boolean);
  const chosen = Number((await searchParams).photo ?? 0);
  const stock = item.stock === '' ? null : Number(item.stock);
  const options = (title: string, name: string, list: string) => list && (
    <fieldset><legend>{title}</legend>
      {list.split(',').map((v, i) => <label key={v} className="option"><input type="radio" value={v.trim()} name={name} defaultChecked={i === 0} />{v.trim()}</label>)}
    </fieldset>
  );
  return (<>
    <Header menu={header} logo={logo} />
    <main className="product">
      <Gallery photos={photos} name={item.name} start={photos[chosen] ? chosen : 0} />
      <div>
        <p><a href="/">Home</a> / <a href={`/collections/${slug(section.title)}`}>{section.title}</a></p>
        <h1>{item.name}</h1>
        <p className="price">{item.text}</p>
        <p>Tax included. Shipping calculated at checkout.</p>
        {item.colors && (
          <fieldset><legend>Colour</legend>
            {item.colors.split(',').map((v, i) => <a key={i} href={`?photo=${i}`} className="option" aria-current={i === chosen}>{v.trim()}</a>)}
          </fieldset>
        )}
        {options('Size', 'size', item.sizes)}
        <p>Worldwide Shipping Available</p>
        {stock !== null && stock <= 5 && <p>{stock > 0 ? `Low stock - ${stock} items left` : 'Sold out'}</p>}
        <AddToCart product={{ id: item.id, name: item.name, price: item.text, image: photos[0] ?? '' }} color={item.colors.split(',')[chosen]?.trim() ?? item.colors.split(',')[0]?.trim() ?? ''} />
        <details><summary>Description and Care</summary>
          {item.details && <p>{item.details}</p>}
          <dl className="specs">{specRows(item.specs).map(r => <div key={r.label}><dt>{r.label}</dt><dd>{r.value || '—'}</dd></div>)}</dl>
        </details>
        <details><summary>Shipping &amp; return</summary><p>{item.shipping || 'Details coming soon.'}</p></details>
        <Share name={item.name} />
      </div>
    </main>
    <div className="buybar"><div><strong>{item.text}</strong><small>Inclusive of tax</small></div><AddToCart product={{ id: item.id, name: item.name, price: item.text, image: photos[0] ?? '' }} color={item.colors.split(',')[chosen]?.trim() ?? item.colors.split(',')[0]?.trim() ?? ''} /></div>
    <Footer menu={footer} logo={logo} />
  </>);
}
