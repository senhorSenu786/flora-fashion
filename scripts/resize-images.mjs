// Makes thumbnail and banner copies for images added before this update.
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { writeVariants } from '../src/features/home/variants.mjs';

const file = 'data/site.json';
let json = await readFile(file, 'utf8');
const old = [...new Set(json.match(/\/uploads\/[^"]+?\.(webp|jpg|jpeg|png)/g) ?? [])].filter(u => !/-v\.webp$/.test(u));
await copyFile(file, 'data/site.backup.json');
let done = 0;
for (const url of old) {
  const next = url.replace(/\.[a-z]+$/, '-v.webp');
  try {
    await writeVariants(`public${url}`, `public${next.replace('.webp', '')}`);
    json = json.replaceAll(`"${url}"`, `"${next}"`);
    done++;
  } catch (error) { console.warn(`Skipped ${url}: ${error.message}`); }
}
await writeFile(file, json);
console.log(`Resized ${done} of ${old.length} images`);
