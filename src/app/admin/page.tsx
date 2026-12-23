import { notFound } from 'next/navigation';
import { getSite } from '@/features/home/store';
import { types } from '@/features/home/schema';
import { Block, Footer, Header } from '@/features/home/view';
import { MenuEditor } from './menu-editor';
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

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { logo, sections, collections, header, footer } = await getSite();
  const { error } = await searchParams;
  return (
    <main className="admin">
      <h1>Flora Fashion admin</h1>
      <p><a href="/">View home page</a></p>
      {error && <p role="alert">Image not saved. Use a JPG, PNG or WebP under 10 MB, or a link starting with https://</p>}

      <div className="split">
        <details><summary>Header menu</summary><MenuEditor name="header" menu={header} /></details>
        <div className="preview open"><Header menu={header} logo={logo} /></div>
      </div>
      <div className="split">
        <details><summary>Footer menu</summary><MenuEditor name="footer" menu={footer} /></details>
        <div className="preview open"><Footer menu={footer} logo={logo} /></div>
      </div>
      <form action={act.addSection}>
        <label>New section template<select name="type">{types.map(t => <option key={t}>{t}</option>)}</select></label>
        <label>Title<input name="title" required /></label>
        <button>Add section</button>
      </form>

      <details><summary>Logo</summary>
        <form action={act.saveLogo}>
          <Image src={logo} size="600 × 240 px, transparent PNG" />
          <button>Save logo</button>
        </form>
      </details>

      <form action={act.addCollection}>
        <label>New collection page (use the same name as the menu link)<input name="title" required /></label>
        <button>Add collection</button>
      </form>

      {[...sections, ...collections].map((s, i) => {
        const isCollection = i >= sections.length;
        const id = <input type="hidden" name="id" value={s.id} />;
        return (
          <article key={s.id} className="split"><div>
            <h2>{s.title} <small>({isCollection ? 'collection page' : s.type})</small></h2>
            {isCollection && <p><a href={`/collections/${s.id}`} target="_blank">View collection page</a></p>}
            {!isCollection && <form action={act.move}>{id}
              <button name="dir" value="up" disabled={i === 0}>Move up</button>
              <button name="dir" value="down" disabled={i === sections.length - 1}>Move down</button>
            </form>}
            <details><summary>{isCollection ? 'Edit banner' : 'Edit section'}</summary>
              <form action={act.saveSection}>{id}
                <Field label="Title" name="title" value={s.title} />
                <label>Text<textarea name="text" defaultValue={s.text} /></label>
                <Field label="Button label" name="button" value={s.button} />
                <Field label="Button link" name="link" value={s.link} />
                <Image src={s.image} size={sizeFor(s.type, isCollection)} />
                <button>Save section</button>
              </form>
            </details>
            {!['hero', 'banner', 'story'].includes(s.type) && (
              <details><summary>Items ({s.items.length})</summary>
                {s.items.map(x => (
                  <details key={x.id}><summary>{x.name}</summary>
                    <form action={act.saveItem}>{id}<input type="hidden" name="item" value={x.id} />
                      <Field label="Name" name="name" value={x.name} />
                      <Field label="Price, description or review" name="text" value={x.text} />
                      <Field label="Badge (for example Sold Out)" name="badge" value={x.badge} />
                      <Field label="Link" name="link" value={x.link} />
                      <Image src={x.image} size={s.type === 'features' ? '200 × 200 px icon, transparent PNG' : '1200 × 1600 px, portrait 3:4'} />
                      {s.type === 'products' && (<>
                        <Field label="Colours, separated by commas" name="colors" value={x.colors} />
                        <Field label="Sizes, separated by commas" name="sizes" value={x.sizes} />
                        <Field label="Stock quantity" name="stock" value={x.stock} />
                        <label>Description<textarea name="details" defaultValue={x.details} /></label>
                        {x.images.map((src, n) => <label key={src}><img src={src} alt="" width={80} /><input type="checkbox" name={`drop${n}`} /> Delete photo</label>)}
                        <label>Shipping and return<textarea name="shipping" defaultValue={x.shipping} /></label>
                        <label>Add more photos (select several). Best size: 1200 × 1600 px, up to 10 MB each<input type="file" multiple name="gallery" accept="image/jpeg,image/png,image/webp" /></label>
                        <label>Or add a photo link<input type="url" name="galleryUrl" placeholder="https://..." /></label>
                        <p><a href={`/product/${x.id}`} target="_blank">View product page</a></p>
                      </>)}
                      <button>Save item</button>
                      <button formAction={act.removeItem}>Delete item</button>
                    </form>
                  </details>
                ))}
                <form action={act.addItem}>{id}<button>Add item</button></form>
              </details>
            )}
            <details><summary>Delete section</summary>
              <form action={act.removeSection}>{id}<button>Confirm delete</button></form>
            </details>
            </div>
            <div className="preview"><Block s={s} /></div>
          </article>
        );
      })}
      <details><summary>Restore original sections and menus</summary>
        <form action={act.reset}><button>Restore and discard my changes</button></form></details>
    </main>
  );
}
