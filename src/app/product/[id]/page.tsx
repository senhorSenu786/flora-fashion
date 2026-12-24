import { notFound } from 'next/navigation';
import { slug } from '@/features/home/menu';
import { specRows } from '@/features/home/specs';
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
  const current = photos[chosen] ?? photos[0];
  const stock = item.stock === '' ? null : Number(item.stock);
  const options = (title: string, name: string, list: string) => list && (
    <fieldset><legend>{title}</legend>
      {list.split(',').map((v, i) => <label key={v} className="option"><input type="radio" name={name} defaultChecked={i === 0} />{v.trim()}</label>)}
    </fieldset>
  );
  return (<>
    <Header menu={header} logo={logo} />
    <main className="product">
      <div className="slider" aria-label="Product photos">{photos.length
        ? photos.map((p, i) => <img key={p} src={p} alt={`${item.name}, photo ${i + 1}`} />)
        : <span className="photo" />}</div>
      <div className="thumbs">{photos.map((p, i) => <a key={p} href={`?photo=${i}`} aria-current={p === current}><img src={p} alt={`Photo ${i + 1}`} /></a>)}
        {!photos.length && [1, 2, 3, 4].map(n => <span key={n} className="photo" />)}</div>
      <div className="main-photo">{current ? <img src={current} alt={item.name} /> : <span className="photo" />}</div>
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
        <button disabled>Add to cart</button>
        <button disabled className="buy">Buy it now</button>
        <details open><summary>Description and Care</summary>
          {item.details && <p>{item.details}</p>}
          <dl className="specs">{specRows(item.specs).map(r => <div key={r.label}><dt>{r.label}</dt><dd>{r.value || '—'}</dd></div>)}</dl>
        </details>
        <details><summary>Shipping &amp; return</summary><p>{item.shipping || 'Details coming soon.'}</p></details>
      </div>
    </main>
    <div className="buybar"><div><strong>{item.text}</strong><small>Inclusive of tax</small></div><button disabled>Add to cart</button></div>
    <Footer menu={footer} logo={logo} />
  </>);
}
