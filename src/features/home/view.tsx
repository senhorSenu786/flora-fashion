import { hrefFor, slug } from './menu';
import type { Menu, Section } from './schema';

const bg = (image: string) => (image ? { backgroundImage: `url(${JSON.stringify(image)})` } : undefined);

export function Block({ s }: { s: Section }) {
  const button = s.button && <a className="button" href={hrefFor(s.link, s.title)}>{s.button}</a>;
  if (s.type === 'hero' || s.type === 'banner' || s.type === 'story')
    return (
      <section className={s.type} style={bg(s.image)}>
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
          {!['testimonials', 'features'].includes(s.type) && <span className="photo" style={bg(x.image)} />}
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
    <header><a href="/"><Logo src={logo} /></a><label className="burger"><input id="menu-open" type="checkbox" />☰ Menu</label><Drawer menu={menu} /><Nav menu={menu} /></header></>
);
// Product sections only choose which products to show; the products live in categories.
export function resolve(s: Section, categories: Section[]): Section {
  if (s.type !== 'products') return s;
  const all = categories.flatMap(c => c.items);
  const items = s.source === 'all' ? all
    : s.source === 'latest' ? [...all].sort((a, b) => b.createdAt - a.createdAt)
    : !s.source || s.source === 'picked' ? s.picks.flatMap(id => all.find(x => x.id === id) ?? [])
    : categories.find(c => c.id === s.source)?.items ?? [];
  return { ...s, items };
}

// Full-screen phone menu: tabs for menus with dropdowns, plain rows for the rest.
function Drawer({ menu }: { menu: Menu }) {
  const tabbed = menu.filter(m => m.columns.length);
  const row = (label: string, link: string, key: string) =>
    <a key={key} className="row-link" href={hrefFor(link, label)}>{label}<span aria-hidden="true">›</span></a>;
  return (
    <div className="drawer">
      <label htmlFor="menu-open" className="close">✕</label>
      <div className="account"><button disabled>Register</button><button disabled>Login</button></div>
      <div className="mtabs">{tabbed.map((m, i) => (
        <div key={i} className="mtab">
          <input type="radio" name="mtab" id={`mt-${i}`} defaultChecked={i === 0} />
          <label htmlFor={`mt-${i}`}>{m.label}</label>
          <div className="mpanel">
            {row(`All ${m.label}`, m.link === '/' ? `/collections/${slug(m.label)}` : m.link, 'all')}
            {m.columns.map((c, j) => c.heading
              ? <details key={j}><summary className="row-link">{c.heading}<span aria-hidden="true">›</span></summary>
                  {c.links.map((l, k) => row(l.label, l.link, `${k}`))}</details>
              : c.links.map((l, k) => row(l.label, l.link, `${j}-${k}`)))}
          </div>
        </div>
      ))}</div>
      {menu.filter(m => !m.columns.length).map((m, i) => row(m.label, m.link, `${i}`))}
    </div>
  );
}
