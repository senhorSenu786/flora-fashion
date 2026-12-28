import 'server-only';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { siteSchema, type Site } from './schema';
import { migrate } from './migrate';
import { defaults } from './defaults';

// Temporary file storage, to be replaced by Supabase later.
const file = path.join(process.cwd(), 'data', 'site.json');
const uploads = path.join(process.cwd(), 'public', 'uploads');

export async function getSite(): Promise<Site> {
  try {
    return migrate(siteSchema.parse(JSON.parse(await readFile(file, 'utf8'))));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return migrate(structuredClone(defaults));
    throw error;
  }
}
export async function saveSite(site: Site) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(siteSchema.parse(site), null, 2));
}
// Checks the real file content, then converts to WebP (max 2400px wide or tall).
export async function saveImage(upload: File): Promise<string | null> {
  if (upload.size > 10 * 1024 * 1024) return null;
  try {
    const image = sharp(Buffer.from(await upload.arrayBuffer()));
    const { format } = await image.metadata();
    if (!format || !['jpeg', 'png', 'webp'].includes(format)) return null;
    const data = await image.rotate()
      .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 }).toBuffer();
    const name = `${crypto.randomUUID()}.webp`;
    await mkdir(uploads, { recursive: true });
    await writeFile(path.join(uploads, name), data);
    return `/uploads/${name}`;
  } catch (error) {
    console.error('Image conversion failed', error);
    return null;
  }
}
export async function removeUnused(images: string[], site: Site) {
  const used = JSON.stringify(site);
  for (const image of images)
    if (image.startsWith('/uploads/') && !used.includes(image))
      await unlink(path.join(uploads, path.basename(image))).catch(() => {});
}
export async function getOrders(): Promise<any[]> {
  try { return JSON.parse(await readFile(path.join(process.cwd(), 'data', 'orders.json'), 'utf8')); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []; throw error; }
}
export async function saveOrder(order: object) {
  const orders = await getOrders();
  await mkdir(path.join(process.cwd(), 'data'), { recursive: true });
  await writeFile(path.join(process.cwd(), 'data', 'orders.json'), JSON.stringify([order, ...orders], null, 2));
}
