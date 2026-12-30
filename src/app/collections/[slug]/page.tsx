import { sized, slug as toSlug } from '@/features/home/menu';
import { Filters } from './filters';
import { getSite } from '@/features/home/store';
import { Footer, Header, resolve } from '@/features/home/view';

export const dynamic = 'force-dynamic';

const price = (v: string) => Number(v.replace(/,/g, '').match(/\d+(\.\d+)?/)?.[0] ?? 0);

export default async function Collection({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; sort?: string; show?: string; page?: string }>;
}) {
  const { slug } = await params;
  const { q = '', sort = '', show = '12', page = '1' } = await searchParams;
  const { logo, sections, collections, header, footer } = await getSite();
  const found = collections.find(c => c.id === slug)
    ?? sections.find(s => s.type === 'products' && toSlug(s.title) === slug);
  const title = found?.title ?? slug.replace(/-/g, ' ');
  const items = (!found ? [] : collections.includes(found) ? found.items : resolve(found, collections).items).filter(x => x.name.toLowerCase().includes(q.toLowerCase()));
  if (sort === 'low') items.sort((a, b) => price(a.text) - price(b.text));
  if (sort === 'high') items.sort((a, b) => price(b.text) - price(a.text));
  if (sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name));
  const size = [12, 24, 48].includes(Number(show)) ? Number(show) : 12;
  const pages = Math.max(1, Math.ceil(items.length / size));
  const at = Math.min(Math.max(1, Math.floor(Number(page)) || 1), pages);
  const sorts: Record<string, string> = { low: 'Price, low to high', high: 'Price, high to low', name: 'Name' };
  const chips = [
    ...(q ? [{ key: 'q', text: `Search: ${q}` }] : []),
    ...(sorts[sort] ? [{ key: 'sort', text: sorts[sort] }] : []),
    ...(size !== 12 ? [{ key: 'show', text: `Show ${size}` }] : []),
  ];
  const without = (key: string) => {
    const next = new URLSearchParams({ q, sort, show: String(size) });
    next.delete(key);
    return `?${next}`;
  };
  return (<>
    <Header menu={header} logo={logo} />
    <main>
      <div className="collection-banner" style={found?.image ? { backgroundImage: `url(${JSON.stringify(sized(found.image, 'banner'))})` } : undefined}>
        <p><a href="/">Home</a> /</p><h1>{title}</h1>
      </div>
      <Filters q={q} sort={sort} size={size} />
      {chips.length > 0 && (
        <div className="chips">
          {chips.map(c => <a key={c.key} className="chip" href={without(c.key)} aria-label={`Remove ${c.text}`}>{c.text}<span aria-hidden="true">✕</span></a>)}
          <a className="clear" href="?">Clear All</a>
        </div>
      )}
      <section className="grid">
        <p>{items.length} products</p>
        <ul>{items.slice((at - 1) * size, at * size).map(x => (
          <li key={x.id}><a href={`/product/${x.id}`}>
            <span className="photo" style={x.image ? { backgroundImage: `url(${JSON.stringify(sized(x.image, 'thumb'))})` } : undefined} />
            {x.badge && <span className="badge">{x.badge}</span>}
            <span className="name">{x.name}</span><span>{x.text}</span>
          </a></li>
        ))}</ul>
        {pages > 1 && Array.from({ length: pages }, (_, i) => (
          <a key={i} className="option" aria-current={i + 1 === at} href={`?${new URLSearchParams({ q, sort, show: String(size), page: String(i + 1) })}`}>{i + 1}</a>
        ))}
      </section>
    </main>
    <Footer menu={footer} logo={logo} />
  </>);
}
