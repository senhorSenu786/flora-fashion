// Fills EMPTY images with free Pixabay stock photos for demos, saved into public/uploads. Never replaces your own images.
import { copyFile, mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const key = process.env.PIXABAY_API_KEY;
if (!key) throw new Error('Set PIXABAY_API_KEY first (free key from pixabay.com/api/docs)');
const file = 'data/site.json';
const site = JSON.parse(await readFile(file, 'utf8').catch(() => {
  throw new Error('data/site.json not found. Open admin, save any section once, then run this again.');
}));

// Traditional fashion searches. SafeSearch stays on; still review every photo.
const topic = name => /lehenga|gown/i.test(name) ? 'indian dress woman'
  : /dupatta/i.test(name) ? 'indian woman dupatta'
  : /kurti|top|kaftan|co-ord|anarkali|salwar|suit|cotton|chikankari/i.test(name) ? 'indian woman traditional dress'
  : /saree|silk|banarasi|chanderi/i.test(name) ? 'saree woman' : 'indian fashion woman';
const fallback = 'saree woman';

const rejected = new Set((await readFile('data/rejected-photos.txt', 'utf8').catch(() => '')).split('\n'));
const cache = new Map(), used = new Map();
async function photo(name, wide) {
  const query = topic(name), id = `${query}|${wide}`;
  if (!cache.has(id)) {
    const params = new URLSearchParams({ key, q: query, image_type: 'photo', safesearch: 'true',
      per_page: '40', orientation: wide ? 'horizontal' : 'vertical' });
    const res = await fetch(`https://pixabay.com/api/?${params}`);
    if (!res.ok) throw new Error(`Pixabay returned ${res.status}. Check your key.`);
    let hits = (await res.json()).hits;
    if (!hits.length) {
      params.set('q', fallback);
      const again = await fetch(`https://pixabay.com/api/?${params}`);
      hits = again.ok ? (await again.json()).hits : [];
    }
    cache.set(id, hits.filter(h => !rejected.has(String(h.id))));
  }
  const list = cache.get(id), n = used.get(id) ?? 0;
  used.set(id, n + 1);
  const hit = list[n % list.length];
  if (!hit) return '';
  // Pixabay does not allow hotlinking, so keep our own copy.
  const res = await fetch(hit.largeImageURL);
  if (!res.ok) return '';
  const data = await sharp(Buffer.from(await res.arrayBuffer())).webp({ quality: 82 }).toBuffer();
  const file = `pixabay-${hit.id}.webp`;
  await mkdir('public/uploads', { recursive: true });
  await writeFile(`public/uploads/${file}`, data);
  return `/uploads/${file}`;
}

let count = 0;
async function fill(target, name, wide = false) {
  // Empty slots and earlier demo photos are filled; your own images are kept.
  const demo = /\/uploads\/pixabay-|images\.pexels\.com/.test(target.image);
  if (target.image && !demo) return;
  target.image = await photo(name, wide);
  if (target.image) count++;
}
for (const s of site.sections) {
  if (['hero', 'banner', 'story'].includes(s.type)) await fill(s, s.title, true);
  if (['categories', 'cards', 'products'].includes(s.type)) for (const x of s.items) await fill(x, x.name);
}
for (const c of site.collections) {
  await fill(c, c.title, true);
  for (const x of c.items) {
    x.images ??= [];
    await fill(x, `${x.name} ${c.title}`);
    // Two extra photos so the product page slider has something to slide.
    for (let i = 0; x.images.length < 4 && i < 8; i++) {
      const extra = await photo(`${x.name} ${c.title}`);
      if (extra && extra !== x.image && !x.images.includes(extra)) { x.images.push(extra); count++; }
    }
  }
}
await copyFile(file, 'data/site.backup.json');
await writeFile(file, JSON.stringify(site, null, 2));
console.log(`Added ${count} photos. Previous content saved in data/site.backup.json`);
// Delete downloaded demo photos that nothing uses any more.
const json = JSON.stringify(site);
for (const f of await readdir('public/uploads').catch(() => []))
  if (f.startsWith('pixabay-') && !json.includes(f)) await unlink(`public/uploads/${f}`);
