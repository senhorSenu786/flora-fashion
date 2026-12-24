import { slug as toSlug } from '@/features/home/menu';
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
  return (<>
    <Header menu={header} logo={logo} />
    <main>
      <div className="collection-banner" style={found?.image ? { backgroundImage: `url(${JSON.stringify(found.image)})` } : undefined}>
        <p><a href="/">Home</a> /</p><h1>{title}</h1>
      </div>
      <form className="filters" key={`${q}|${sort}|${size}`}>
        <input name="q" defaultValue={q} placeholder="Search products" aria-label="Search products" />
        <label>Show <select name="show" defaultValue={size}><option>12</option><option>24</option><option>48</option></select></label>
        <select name="sort" defaultValue={sort} aria-label="Sort by">
          <option value="">Featured</option><option value="low">Price, low to high</option>
          <option value="high">Price, high to low</option><option value="name">Name</option>
        </select>
        <button>Apply</button>
      </form>
      <section className="grid">
        <p>{items.length} products</p>
        <ul>{items.slice((at - 1) * size, at * size).map(x => (
          <li key={x.id}><a href={`/product/${x.id}`}>
            <span className="photo" style={x.image ? { backgroundImage: `url(${JSON.stringify(x.image)})` } : undefined} />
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
