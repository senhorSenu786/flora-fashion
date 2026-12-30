import { sized } from '@/features/home/menu';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { getOrders, getSite } from '@/features/home/store';
import { types, type Item, type Section } from '@/features/home/schema';
import { Block, Footer, Header, resolve } from '@/features/home/view';
import { MenuEditor } from './menu-editor';
import { specTemplate } from '@/features/home/specs';
import { Sortable } from './sortable';
import * as act from './actions';

export const dynamic = 'force-dynamic';

function sizeFor(type: string, collection: boolean) {
  if (collection) return '2400 × 900 px, subject in the centre';
  if (type === 'story') return '2400 × 1200 px, keep people to the right of the text box';
  return '2400 × 1200 px, subject in the centre (edges may be cropped on phones)';
}
function Image({ src, size }: { src: string; size: string }) {
  return (<>
    {src && <img src={src} alt="Current image" width={120} />}
    <label>{src ? 'Replace image' : 'Upload image'} <small> Best size: {size}. JPG, PNG or WebP, up to 10 MB. Converted to WebP automatically.</small><input type="file" name="file" accept="image/jpeg,image/png,image/webp" /></label>
    <label>Or paste an image link<input type="url" name="imageUrl" placeholder="https://..." /></label>
    {src && <label><input type="checkbox" name="removeImage" /> Delete image</label>}
  </>);
}
const Field = ({ label, name, value }: { label: string; name: string; value: string }) =>
  <label>{label}<input name={name} defaultValue={value} /></label>;

const tabs = ['home', 'products', 'categories', 'menus', 'pages', 'orders', 'settings'] as const;
function ItemForm({ parent, type, x, categories }: { parent: string; type: Section['type']; x: Item; categories?: Section[] }) {
  return (
                    <form action={categories ? act.addProduct : act.saveItem}><input type="hidden" name="id" value={parent} /><input type="hidden" name="item" value={x.id} />
      {categories && <label>Category<select name="category">{categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>}
                      <Field label="Name" name="name" value={x.name} />
                      <Field label="Price, description or review" name="text" value={x.text} />
                      <Field label="Badge (for example Sold Out)" name="badge" value={x.badge} />
                      <Field label="Link" name="link" value={x.link} />
                      {type === 'products' && <p><strong>Thumbnail</strong> (shown in lists)</p>}
                      <Image src={x.image} size={type === 'features' ? '200 × 200 px icon, transparent PNG' : '1200 × 1600 px, portrait 3:4'} />
                      {type === 'products' && (<>
                        <Field label="Colours, separated by commas" name="colors" value={x.colors} />
                        <Field label="Sizes, separated by commas" name="sizes" value={x.sizes} />
                        <Field label="Stock quantity" name="stock" value={x.stock} />
                        <label>Description<textarea name="details" defaultValue={x.details} /></label>
                        <div className="gallery">{x.images.map(src => <span key={src}><img src={src} alt="" />
                          <button formAction={act.removePhoto.bind(null, src)} aria-label="Delete this photo">✕</button></span>)}</div>
                        <label>Description and care (type after each colon)<textarea name="specs" rows={12} defaultValue={x.specs || specTemplate} /></label>
                        <label>Shipping and return<textarea name="shipping" defaultValue={x.shipping} /></label>
                        <label>Product page photos (select several). Best size: 1200 × 1600 px, up to 10 MB each<input type="file" multiple name="gallery" accept="image/jpeg,image/png,image/webp" /></label>
                        <label>Or add a photo link<input type="url" name="galleryUrl" placeholder="https://..." /></label>
                        {!categories && <p><a href={`/product/${x.id}`} target="_blank">View product page</a></p>}
                      </>)}
                      <button>{categories ? 'Add product' : 'Save'}</button>
                      {!categories && <button formAction={act.removeItem}>Delete</button>}
                    </form>
  );
}

const paths = {
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  up: 'M6 14l6-6 6 6', down: 'M6 10l6 6 6-6', plus: 'M12 5v14M5 12h14',
};
const Icon = ({ name }: { name: keyof typeof paths }) => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
);
function Modal({ id, label, title, children }: { id: string; label: React.ReactNode; title: string; children: React.ReactNode }) {
  return (<>
    <button type="button" popoverTarget={id} title={title} aria-label={title} className="trigger">{label}</button>
    <div id={id} popover="auto" className="modal">
      <header><h2>{title}</h2><button type="button" popoverTarget={id} popoverTargetAction="hide" aria-label="Close">✕</button></header>
      {children}
    </div>
  </>);
}
const Hidden = ({ id }: { id: string }) => <input type="hidden" name="id" value={id} />;

function SectionForm({ s, collections, category }: { s: Section; collections: Section[]; category?: boolean }) {
  return (<>
    <form action={act.saveSection} key={`${s.hidden}|${s.limit}|${s.source}|${s.picks}`}><Hidden id={s.id} />
      <Field label="Title" name="title" value={s.title} />
      {!category && (<>
        <label>Text<textarea name="text" defaultValue={s.text} /></label>
        <Field label="Button label" name="button" value={s.button} />
        <Field label="Button link" name="link" value={s.link} />
      </>)}
      <Image src={s.image} size={sizeFor(s.type, !!category)} />
      {!category && (<>
        <input type="hidden" name="visibility" value="1" />
        <label><input type="checkbox" name="hidden" defaultChecked={s.hidden} /> Hide from home page</label>
        {!['hero', 'banner', 'story'].includes(s.type) && <label>Number of items to show (0 = all)<input type="number" name="limit" min={0} defaultValue={s.limit} /></label>}
        {s.type === 'products' && (<>
          <label>Products shown<select name="source" defaultValue={s.source || 'picked'}>
            <option value="picked">Selected products</option><option value="latest">New arrivals (newest first)</option><option value="all">All products</option>
            {collections.map(c => <option key={c.id} value={c.id}>Category: {c.title}</option>)}
          </select></label>
          <details><summary>Choose selected products</summary>
            {collections.flatMap(c => c.items).map(x => <label key={x.id}><input type="checkbox" name="pick" value={x.id} defaultChecked={s.picks.includes(x.id)} /> {x.name}</label>)}
          </details>
        </>)}
      </>)}
      <button name="save" value="save">Save</button>
    </form>
    {!category && !['hero', 'banner', 'story', 'products'].includes(s.type) && (<>
      {s.items.map(x => <details key={x.id}><summary>{x.name}</summary><ItemForm parent={s.id} type={s.type} x={x} /></details>)}
      <form action={act.addItem}><Hidden id={s.id} /><button>Add item</button></form>
    </>)}
  </>);
}
const Delete = ({ s, what }: { s: Section; what: string }) => (
  <Modal id={`del-${s.id}`} label={<Icon name="trash" />} title={`Delete ${what}?`}>
    <p>{s.title}</p><form action={act.removeSection}><Hidden id={s.id} /><button>Yes, delete</button></form>
  </Modal>
);
const Thumb = ({ src }: { src: string }) => <span className="thumb" style={src ? { backgroundImage: `url(${JSON.stringify(sized(src, 'thumb'))})` } : undefined} />;

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string; tab?: string; cat?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { pages, logo, sections, collections, header, footer } = await getSite();
  const { error, tab: asked, cat } = await searchParams;
  const tab = tabs.find(t => t === asked) ?? 'home';
  const dark = (await cookies()).get('admin-theme')?.value === 'dark';
  const orders = tab === 'orders' ? await getOrders() : [];
  const products = collections.filter(c => !cat || c.id === cat).flatMap(c => c.items.map(x => ({ c, x })))
    .sort((a, b) => b.x.createdAt - a.x.createdAt);
  return (
    <main className={dark ? 'admin dark' : 'admin'}>
      <nav className="tabs"><strong>Flora admin</strong>
        {tabs.map(t => <a key={t} href={`?tab=${t}`} aria-current={t === tab ? 'page' : undefined}>{t}</a>)}
        <a href="/" target="_blank">View site ↗</a>
        <form action={act.setTheme}><button name="theme" value={dark ? 'light' : 'dark'} className="switch" role="switch" aria-checked={dark}><span />Dark mode</button></form>
      </nav>
      <div className="content">
        <h1>{tab}</h1>
        {error && <p role="alert">{error === 'used' ? 'Move or delete this category’s products first.' : 'Image not saved. Use a JPG, PNG or WebP under 10 MB, or an https:// link.'}</p>}

        {tab === 'home' && (<>
          <Modal id="add-section" label={<><Icon name="plus" /> Add section</>} title="Add section">
            <form action={act.addSection}>
              <label>Template<select name="type">{types.map(t => <option key={t}>{t}</option>)}</select></label>
              <label>Title<input name="title" required /></label><button>Add</button>
            </form>
          </Modal>
          <div className="canvas">
            <div className="preview"><Header menu={header} logo={logo} /></div>
            <Sortable ids={sections.map(s => s.id)}>
              {sections.map((s, i) => (
                <article key={s.id} className={s.hidden ? 'is-hidden' : undefined}>
                  <div className="tools">
                    <span>{s.title}{s.hidden && ' · hidden'}</span>
                    <form action={act.move}><Hidden id={s.id} />
                      <button name="dir" value="up" disabled={i === 0} aria-label="Move up" title="Move up"><Icon name="up" /></button>
                      <button name="dir" value="down" disabled={i === sections.length - 1} aria-label="Move down" title="Move down"><Icon name="down" /></button>
                    </form>
                    <Modal id={`edit-${s.id}`} label={<Icon name="edit" />} title={`Edit ${s.title}`}><SectionForm s={s} collections={collections} /></Modal>
                    <Delete s={s} what="section" />
                  </div>
                  <div className="preview"><Block s={resolve(s, collections)} /></div>
                </article>
              ))}
            </Sortable>
            <div className="preview"><Footer menu={footer} logo={logo} /></div>
          </div>
        </>)}

        {tab === 'products' && (<>
          <Modal id="add-product" label="+ Add product" title="Add product">
            {collections.length
              ? <ItemForm parent="" type="products" categories={collections} x={{ id: '', name: '', text: '', badge: '', link: '/', image: '',
                  images: [], colors: '', sizes: '', stock: '', details: '', shipping: '', specs: '', createdAt: 0 }} />
              : <p>Add a category first.</p>}
          </Modal>
          <p className="filter"><a href="?tab=products">All</a>{collections.map(c => <a key={c.id} href={`?tab=products&cat=${c.id}`}>{c.title} ({c.items.length})</a>)}</p>
          <div className="cards-grid">{products.map(({ c, x }) => (
            <article key={x.id}><Thumb src={x.image} /><strong>{x.name}</strong><span>{c.title} · {x.text || 'No price'}</span>
              <Modal id={`p-${x.id}`} label="Edit" title={x.name}>
                <form action={act.moveProduct} key={c.id}><Hidden id={c.id} /><input type="hidden" name="item" value={x.id} />
                  <label>Category<select name="category" defaultValue={c.id}>{collections.map(o => <option key={o.id} value={o.id}>{o.title}</option>)}</select></label>
                  <button>Change category</button>
                </form>
                <ItemForm parent={c.id} type="products" x={x} />
              </Modal>
            </article>
          ))}</div>
        </>)}

        {tab === 'categories' && (<>
          <Modal id="add-category" label="+ Add category" title="Add category">
            <form action={act.addCollection}><label>Name<input name="title" required /></label><button>Add</button></form>
          </Modal>
          <div className="cards-grid">{collections.map(c => (
            <article key={c.id}><Thumb src={c.image} /><strong>{c.title}</strong><span>{c.items.length} products</span>
              <Modal id={`c-${c.id}`} label="Edit" title={c.title}><SectionForm s={c} collections={collections} category /></Modal>
              <Delete s={c} what="category" />
            </article>
          ))}</div>
        </>)}

        {tab === 'menus' && ([['header', header], ['footer', footer]] as const).map(([name, menu]) => (
          <section key={name} className="panel-card"><h2>{name} menu</h2>
            <MenuEditor name={name} menu={menu} />
            <div className="preview open">{name === 'header' ? <Header menu={menu} logo={logo} /> : <Footer menu={menu} logo={logo} />}</div>
          </section>
        ))}

        {tab === 'pages' && pages.map(p => (
          <form key={p.slug} action={act.savePage} className="panel-card"><input type="hidden" name="slug" value={p.slug} />
            <label>Title<input name="title" defaultValue={p.title} required /></label>
            <label>Text<textarea name="body" rows={8} defaultValue={p.body} /></label>
            <button>Save {p.title}</button>
          </form>
        ))}
        {tab === 'orders' && (orders.length ? orders.map(o => (
          <article key={o.id} className="panel-card"><h2>#{o.id} · {o.name} · {o.date.slice(0, 10)}</h2>
            <p>{o.phone} · {o.email}<br />{o.address}, {o.city}, {o.country}<br />{o.payment}</p>
            {o.lines.map((l: any, i: number) => <p key={i}>{l.qty} × {l.name} {l.size} {l.color} · {l.price}</p>)}
          </article>
        )) : <p>No orders yet.</p>)}

        {tab === 'settings' && (<>
          <form action={act.saveLogo} className="panel-card"><Image src={logo} size="600 × 240 px, transparent PNG" /><button>Save logo</button></form>
          <Modal id="restore" label="Restore original content" title="Discard all changes?">
            <form action={act.reset}><button>Yes, restore</button></form>
          </Modal>
        </>)}
      </div>
    </main>
  );
}
