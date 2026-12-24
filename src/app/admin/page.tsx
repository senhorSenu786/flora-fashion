import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { getSite } from '@/features/home/store';
import { types, type Item, type Section } from '@/features/home/schema';
import { Block, Footer, Header, resolve } from '@/features/home/view';
import { MenuEditor } from './menu-editor';
import { specTemplate } from '@/features/home/specs';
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

const tabs = ['home', 'products', 'categories', 'menus', 'settings'] as const;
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
                        {x.images.map((src, n) => <label key={src}><img src={src} alt="" width={80} /><input type="checkbox" name={`drop${n}`} /> Delete photo</label>)}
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

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string; tab?: string; cat?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { logo, sections, collections, header, footer } = await getSite();
  const { error, tab: asked, cat } = await searchParams;
  const dark = (await cookies()).get('admin-theme')?.value === 'dark';
  const tab = tabs.find(t => t === asked) ?? 'home';
  return (
    <main className={dark ? 'admin dark' : 'admin'}>
      <form action={act.setTheme}><button name="theme" value={dark ? 'light' : 'dark'}>{dark ? 'White theme' : 'Black theme'}</button></form>
      <h1>Flora Fashion admin</h1>
      <p><a href="/">View home page</a></p>
      {error === 'used' && <p role="alert">Move or delete this category’s products before deleting it.</p>}
      {error === 'image' && <p role="alert">Image not saved. Use a JPG, PNG or WebP under 10 MB, or a link starting with https://</p>}

      <nav className="tabs">{tabs.map(t => <a key={t} href={`?tab=${t}`} aria-current={t === tab ? 'page' : undefined}>{t}</a>)}</nav>
      {tab === 'menus' && (<>
      <div className="split">
        <details><summary>Header menu</summary><MenuEditor name="header" menu={header} /></details>
        <div className="preview open"><Header menu={header} logo={logo} /></div>
      </div>
      <div className="split">
        <details><summary>Footer menu</summary><MenuEditor name="footer" menu={footer} /></details>
        <div className="preview open"><Footer menu={footer} logo={logo} /></div>
      </div>
      </>)}
      {tab === 'home' && (<>
      <form action={act.addSection}>
        <label>New section template<select name="type">{types.map(t => <option key={t}>{t}</option>)}</select></label>
        <label>Title<input name="title" required /></label>
        <button>Add section</button>
      </form>

      </>)}
      {tab === 'settings' && (<>
      <details><summary>Logo</summary>
        <form action={act.saveLogo}>
          <Image src={logo} size="600 × 240 px, transparent PNG" />
          <button>Save logo</button>
        </form>
      </details>

      <details><summary>Restore original sections and menus</summary>
        <form action={act.reset}><button>Restore and discard my changes</button></form></details>
      </>)}
      {tab === 'categories' && (<>
      <form action={act.addCollection}>
        <label>New category (use the same name as the menu link)<input name="title" required /></label>
        <button>Add category</button>
      </form>

      </>)}
      {tab === 'products' && (<>
        <details><summary>+ Add product</summary>
          {collections.length
            ? <ItemForm parent="" type="products" categories={collections} x={{ id: '', name: '', text: '', badge: '', link: '/', image: '',
                images: [], colors: '', sizes: '', stock: '', details: '', shipping: '', specs: '', createdAt: 0 }} />
            : <p>Add a category first.</p>}
        </details>
        <nav className="tabs"><a href="?tab=products" aria-current={!cat ? 'page' : undefined}>All</a>
          {collections.map(c => <a key={c.id} href={`?tab=products&cat=${c.id}`} aria-current={cat === c.id ? 'page' : undefined}>{c.title} ({c.items.length})</a>)}</nav>
        {collections.filter(c => !cat || c.id === cat).flatMap(c => c.items.map(x => ({ c, x })))
          .sort((a, b) => b.x.createdAt - a.x.createdAt).map(({ c, x }) => (
          <details key={x.id}><summary>{x.name} <small>({c.title}) {x.text}</small></summary>
            <form action={act.moveProduct} key={c.id}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="item" value={x.id} />
              <label>Category<select name="category" defaultValue={c.id}>{collections.map(o => <option key={o.id} value={o.id}>{o.title}</option>)}</select></label>
              <button>Change category</button>
            </form>
            <ItemForm parent={c.id} type="products" x={x} />
          </details>
        ))}
      </>)}
      {(tab === 'home' ? sections : tab === 'categories' ? collections : []).map((s, i) => {
        const isCollection = tab === 'categories';
        const id = <input type="hidden" name="id" value={s.id} />;
        return (
          <article key={s.id} className="split"><div>
            <h2>{s.title} {s.hidden && <small>[Hidden]</small>} <small>({isCollection ? 'category' : s.type})</small></h2>
            {isCollection && <p><a href={`/collections/${s.id}`} target="_blank">View category page</a></p>}
            {!isCollection && <form action={act.move}>{id}
              <button name="dir" value="up" disabled={i === 0}>Move up</button>
              <button name="dir" value="down" disabled={i === sections.length - 1}>Move down</button>
            </form>}
            <details><summary>{isCollection ? 'Edit banner' : 'Edit section'}</summary>
              <form action={act.saveSection} key={`${s.hidden}|${s.limit}|${s.source}|${s.picks}`}>{id}
                <Field label="Title" name="title" value={s.title} />
                <label>Text<textarea name="text" defaultValue={s.text} /></label>
                <Field label="Button label" name="button" value={s.button} />
                <Field label="Button link" name="link" value={s.link} />
                <Image src={s.image} size={sizeFor(s.type, isCollection)} />
                {!isCollection && (<>
                  <input type="hidden" name="visibility" value="1" />
                  {s.type === 'products' && <label>Products shown<select name="source" defaultValue={s.source || 'picked'}>
                    <option value="picked">Selected products</option><option value="latest">New arrivals (newest first)</option><option value="all">All products</option>
                    {collections.map(c => <option key={c.id} value={c.id}>Category: {c.title}</option>)}
                  </select></label>}
                  {s.type === 'products' && <details><summary>Choose selected products</summary>
                    {collections.flatMap(c => c.items).map(x => <label key={x.id}><input type="checkbox" name="pick" value={x.id} defaultChecked={s.picks.includes(x.id)} /> {x.name}</label>)}
                  </details>}
                  <label><input type="checkbox" name="hidden" defaultChecked={s.hidden} /> Hide from home page</label>
                  {!['hero', 'banner', 'story'].includes(s.type) && <label>Number of items to show (0 = all)<input type="number" name="limit" min={0} defaultValue={s.limit} /></label>}
                </>)}
                <button>Save section</button>
              </form>
            </details>
            {!isCollection && !['hero', 'banner', 'story', 'products'].includes(s.type) && (
              <details><summary>Items ({s.items.length})</summary>
                {s.items.map(x => (
                  <details key={x.id}><summary>{x.name}</summary>
                    <ItemForm parent={s.id} type={s.type} x={x} />
                  </details>
                ))}
                <form action={act.addItem}>{id}<button>Add item</button></form>
              </details>
            )}
            <details><summary>Delete section</summary>
              <form action={act.removeSection}>{id}<button>Confirm delete</button></form>
            </details>
            </div>
            <div className="preview"><Block s={resolve(s, collections)} /></div>
          </article>
        );
      })}
    </main>
  );
}
