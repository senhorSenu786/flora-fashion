import { CartIcon } from '../cart/cart';
import { hrefFor, sized, slug } from './menu';
import type { Menu, Section } from './schema';

const bg = (image: string) => (image ? { backgroundImage: `url(${JSON.stringify(image)})` } : undefined);

export function Block({ s }: { s: Section }) {
  const button = s.button && <a className="button" href={hrefFor(s.link, s.title)}>{s.button}</a>;
  if (s.type === 'hero' || s.type === 'banner' || s.type === 'story')
    return (
      <section className={s.type} style={bg(sized(s.image, 'banner'))}>
        <div><h2>{s.title}</h2><p>{s.text}</p>{button}</div>
      </section>
    );
  return (
    <section className={`grid ${s.type}`}>
      <h2>{s.title}</h2>
      {s.text && <p>{s.text}</p>}
      {s.type !== 'cards' && button}
      <ul>{s.items.slice(0, s.limit || s.items.length).map(x => (
        <li key={x.id}><a href={s.type === 'products' ? `/product/${x.id}` : hrefFor(x.link, x.name)}>
          {!['testimonials', 'features'].includes(s.type) && <span className="photo" style={bg(sized(x.image, 'thumb'))} />}
          {s.type === 'features' && x.image && <img src={x.image} alt="" width={56} />}
          {x.badge && <span className="badge">{x.badge}</span>}
          <span className="caption">
            <span className="name">{x.name}</span>
            {x.text && <span>{x.text}</span>}
            {s.type === 'cards' && s.button && <span className="button">{s.button}</span>}
          </span>
        </a></li>
      ))}</ul>
    </section>
  );
}

export function Nav({ menu }: { menu: Menu }) {
  return (
    <nav>{menu.map((m, i) => m.columns.length === 0
      ? <a key={i} href={hrefFor(m.link, m.label)}>{m.label}</a>
      : (
        <div key={i} className={m.columns.length > 1 ? 'drop mega' : 'drop'}>
          <button type="button" tabIndex={0}>{m.label} ▾</button>
          <div className="panel">{m.columns.map((c, j) => (
            <div key={j}>{c.heading && <strong>{c.heading}</strong>}
              {c.links.map((l, k) => <a key={k} href={hrefFor(l.link, l.label)}>{l.label}</a>)}</div>
          ))}</div>
        </div>
      ))}</nav>
  );
}

export const Logo = ({ src }: { src: string }) =>
  src ? <img className="logo" src={src} alt="Flora Fashion" /> : <strong>Flora Fashion</strong>;
export const Footer = ({ menu, logo }: { menu: Menu; logo: string }) => (
  <footer><Logo src={logo} />{menu.map((m, i) => (
    <div key={i}><strong>{m.label}</strong>
      {m.columns.map((c, j) => <div key={j}>{c.heading && <em>{c.heading}</em>}
        {c.links.map((l, k) => <a key={k} href={hrefFor(l.link, l.label)}>{l.label}</a>)}</div>)}</div>
  ))}</footer>
);
export const Header = ({ menu, logo }: { menu: Menu; logo: string }) => (
  <><p className="notice">Worldwide Shipping Available</p>
    <header><a href="/"><Logo src={logo} /></a><CartIcon /><label className="burger"><input id="menu-open" type="checkbox" />☰ Menu</label><Drawer menu={menu} /><Nav menu={menu} /></header></>
);
// Product sections only choose which products to show; the products live in categories.
export function resolve(s: Section, categories: Section[]): Section {
  // Category cards always show their category's image, so one change appears everywhere.
  if (s.type === 'categories' || s.type === 'cards')
    return { ...s, items: s.items.map(x => ({ ...x, image: categories.find(c => c.id === slug(x.name))?.image || x.image })) };
  if (s.type !== 'products') return s;
  const all = categories.flatMap(c => c.items);
  const items = s.source === 'all' ? all
    : s.source === 'latest' ? [...all].sort((a, b) => b.createdAt - a.createdAt)
    : !s.source || s.source === 'picked' ? s.picks.flatMap(id => all.find(x => x.id === id) ?? [])
    : categories.find(c => c.id === s.source)?.items ?? [];
  return { ...s, items };
}

// Full-screen phone menu: items with sub-levels open in place; only final links change page.
function Drawer({ menu }: { menu: Menu }) {
  const row = (label: string, link: string, key: string) => <a key={key} className="row-link" href={hrefFor(link, label)}>{label}</a>;
  const parent = (label: string) => <summary className="row-link">{label}<i className="chev" aria-hidden="true" /></summary>;
  return (
    <div className="drawer">
      <label htmlFor="menu-open" className="close">✕</label>
      {menu.map((m, i) => m.columns.length === 0 ? row(m.label, m.link, `${i}`) : (
        <details key={i}>
          {parent(m.label)}
          {m.columns.map((c, j) => c.heading
            ? <details key={j}>{parent(c.heading)}{c.links.map((l, k) => row(l.label, l.link, `${k}`))}</details>
            : c.links.map((l, k) => row(l.label, l.link, `${j}-${k}`)))}
        </details>
      ))}
    </div>
  );
}
