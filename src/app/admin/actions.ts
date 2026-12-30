'use server';
import { appendFile } from 'node:fs/promises';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { getSite, removeUnused, saveImage, saveSite } from '@/features/home/store';
import { types, type Item, type Site } from '@/features/home/schema';
import { safeLink, slug } from '@/features/home/menu';
import { defaults } from '@/features/home/defaults';

const get = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
async function load() {
  // No login yet, so admin changes are allowed in development only.
  if (process.env.NODE_ENV === 'production') throw new Error('Admin is disabled until login is added');
  return getSite();
}
async function commit(site: Site, old: string[] = []) {
  await saveSite(site);
  await removeUnused(old, site);
  revalidatePath('/');
  revalidatePath('/admin');
}
const find = (site: Site, f: FormData) => [...site.sections, ...site.collections].find(s => s.id === get(f, 'id'));
function httpsLink(url: string) {
  if (!URL.canParse(url) || !url.startsWith('https://')) redirect('/admin?error=image');
  return url;
}
async function nextImage(f: FormData, current: string) {
  const upload = f.get('file');
  if (upload instanceof File && upload.size > 0) {
    const saved = await saveImage(upload);
    if (!saved) redirect('/admin?error=image');
    return saved;
  }
  const url = get(f, 'imageUrl');
  if (url) return httpsLink(url);
  return f.get('removeImage') ? '' : current;
}

export async function addSection(f: FormData) {
  const site = await load();
  const type = types.find(t => t === get(f, 'type'));
  const title = get(f, 'title');
  if (!type || !title) return;
  site.sections.push({ id: crypto.randomUUID(), type, title, text: '', button: '', link: '/', image: '', items: [], source: '', picks: [], hidden: false, limit: 0 });
  await commit(site);
}
export async function saveLogo(f: FormData) {
  const site = await load();
  const old = site.logo;
  site.logo = await nextImage(f, old);
  await commit(site, [old]);
}
export async function addCollection(f: FormData) {
  const site = await load();
  const title = get(f, 'title');
  const id = slug(title);
  if (!id || [...site.sections, ...site.collections].some(s => s.id === id)) return;
  site.collections.push({ id, type: 'products', title, text: '', button: '', link: '/', image: '', items: [], source: '', picks: [], hidden: false, limit: 0 });
  await commit(site);
}
export async function saveSection(f: FormData) {
  const site = await load();
  const s = find(site, f);
  if (!s || !get(f, 'title')) return;
  const old = s.image;
  s.image = await nextImage(f, old);
  Object.assign(s, { title: get(f, 'title'), text: get(f, 'text'), button: get(f, 'button'), link: safeLink(get(f, 'link')) });
  if (f.has('source')) {
    s.source = get(f, 'source');
    s.picks = f.getAll('pick').map(String);
  }
  if (f.has('limit')) s.limit = Math.max(0, Math.floor(Number(get(f, 'limit'))) || 0);
  if (f.has('visibility')) s.hidden = f.has('hidden');
  await commit(site, [old]);
}
export async function move(f: FormData) {
  const site = await load();
  const list = site.sections;
  const i = list.findIndex(s => s.id === get(f, 'id'));
  const j = i + (get(f, 'dir') === 'up' ? -1 : 1);
  const a = list[i], b = list[j];
  if (!a || !b) return;
  list[i] = b; list[j] = a;
  await commit(site);
}
export async function removeSection(f: FormData) {
  const site = await load();
  const s = find(site, f);
  if (!s) return;
  if (site.collections.includes(s) && s.items.length) redirect('/admin?tab=categories&error=used');
  site.sections = site.sections.filter(x => x !== s);
  site.collections = site.collections.filter(x => x !== s);
  await commit(site, [s.image, ...s.items.flatMap(x => [x.image, ...x.images])]);
}
export async function addItem(f: FormData) {
  const site = await load();
  find(site, f)?.items.push({ id: crypto.randomUUID(), name: 'New item', text: '', badge: '', link: '/', image: '', images: [], colors: '', sizes: '', stock: '', details: '', shipping: '', specs: '', createdAt: 0 });
  await commit(site);
}
export async function saveItem(f: FormData) {
  const site = await load();
  const item = find(site, f)?.items.find(x => x.id === get(f, 'item'));
  if (!item) return;
  const section = find(site, f);
  const before = item.image;
  await applyItem(site, item, f);
  // A new image on a home category card also becomes the category's image.
  if (section && (section.type === 'categories' || section.type === 'cards') && item.image !== before) {
    const fresh = await getSite();
    const category = fresh.collections.find(c => c.id === slug(item.name));
    if (category) {
      const old = category.image;
      category.image = item.image;
      await commit(fresh, [old]);
    }
  }
}
export async function removeItem(f: FormData) {
  const site = await load();
  const s = find(site, f);
  const item = s?.items.find(x => x.id === get(f, 'item'));
  if (!s || !item) return;
  s.items = s.items.filter(x => x !== item);
  await commit(site, [item.image, ...item.images]);
}
function change<T>(list: T[], i: number, op: string) {
  const item = list[i];
  const j = op === 'up' ? i - 1 : i + 1;
  const other = list[j];
  if (op === 'delete') list.splice(i, 1);
  else if ((op === 'up' || op === 'down') && item && other) { list[i] = other; list[j] = item; }
}
export async function editMenu(f: FormData) {
  const site = await load();
  const menu = get(f, 'menu') === 'footer' ? site.footer : site.header;
  const op = get(f, 'op');
  const at = (k: string) => (f.has(k) ? Number(get(f, k)) : -1);
  const m = at('m'), c = at('c'), l = at('l');
  const top = menu[m], column = top?.columns[c], link = column?.links[l];
  const label = get(f, 'label'), href = safeLink(get(f, 'link'));
  if (op === 'add') {
    if (column) column.links.push({ label: 'New link', link: '/' });
    else if (top) top.columns.push({ heading: '', links: [] });
    else menu.push({ label: 'New menu', link: '/', columns: [] });
  } else if (link && column) {
    if (op === 'save') Object.assign(link, { label, link: href });
    else change(column.links, l, op);
  } else if (column && top) {
    if (op === 'save') column.heading = label;
    else change(top.columns, c, op);
  } else if (top) {
    if (op === 'save') Object.assign(top, { label, link: href });
    else change(menu, m, op);
  }
  await commit(site);
}
export async function reset() {
  await load();
  await commit(structuredClone(defaults));
}

export async function addProduct(f: FormData) {
  const site = await load();
  const category = site.collections.find(c => c.id === get(f, 'category'));
  if (!category || !get(f, 'name')) return;
  const item: Item = { id: crypto.randomUUID(), name: '', text: '', badge: '', link: '/', image: '',
    images: [], colors: '', sizes: '', stock: '', details: '', shipping: '', specs: '', createdAt: Date.now() };
  category.items.push(item);
  await applyItem(site, item, f);
}
export async function moveProduct(f: FormData) {
  const site = await load();
  const from = find(site, f);
  const to = site.collections.find(c => c.id === get(f, 'category'));
  const item = from?.items.find(x => x.id === get(f, 'item'));
  if (!from || !to || !item || from === to) return;
  from.items = from.items.filter(x => x !== item);
  to.items.push(item);
  await commit(site);
}
export async function setTheme(f: FormData) {
  (await cookies()).set('admin-theme', get(f, 'theme') === 'dark' ? 'dark' : 'light', { path: '/admin', maxAge: 31536000, sameSite: 'lax' });
}

async function applyItem(site: Site, item: Item, f: FormData) {
  const old = item.image;
  item.image = await nextImage(f, old);
  Object.assign(item, { name: get(f, 'name'), text: get(f, 'text'), badge: get(f, 'badge'), link: safeLink(get(f, 'link')) });
  const removed = item.images.filter((_, i) => f.get(`drop${i}`));
  item.images = item.images.filter(x => !removed.includes(x));
  for (const extra of f.getAll('gallery')) {
    if (!(extra instanceof File) || extra.size === 0) continue;
    const saved = await saveImage(extra);
    if (!saved) redirect('/admin?error=image');
    item.images.push(saved);
  }
  const galleryUrl = get(f, 'galleryUrl');
  if (galleryUrl) item.images.push(httpsLink(galleryUrl));
  for (const k of ['colors', 'sizes', 'stock', 'details', 'shipping', 'specs'] as const) if (f.has(k)) item[k] = get(f, k);
  await commit(site, [old, ...removed]);
}
export async function removePhoto(photo: string, f: FormData) {
  const site = await load();
  const item = find(site, f)?.items.find(x => x.id === get(f, 'item'));
  if (!item) return;
  item.images = item.images.filter(x => x !== photo);
  // Remember rejected demo photos so the script does not download them again.
  const id = photo.match(/pixabay-(\d+)/)?.[1];
  if (id) await appendFile('data/rejected-photos.txt', `${id}\n`);
  await commit(site, [photo]);
}
export async function reorder(ids: string[]) {
  const site = await load();
  site.sections.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  await commit(site);
}
export async function savePage(f: FormData) {
  const site = await load();
  const page = site.pages.find(p => p.slug === get(f, 'slug'));
  if (!page || !get(f, 'title')) return;
  Object.assign(page, { title: get(f, 'title'), body: get(f, 'body') });
  await commit(site);
}
