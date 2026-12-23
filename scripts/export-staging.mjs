// Saves the running storefront as static files for GitHub Pages. Admin is not included.
import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const origin = 'http://localhost:3000';
const base = process.env.BASE_PATH ?? '';
const rebase = text => text
  .replace(/(href|src)="\/(?!\/)/g, `$1="${base}/`)
  .replace(/url\((&quot;|["']?)\/(?!\/)/g, `url($1${base}/`);

for (let i = 0; ; i++) {
  try { await fetch(origin); break; }
  catch (error) { if (i > 60) throw error; await new Promise(r => setTimeout(r, 1000)); }
}
const queue = ['/'];
const seen = new Set(queue);
for (const route of queue) {
  const response = await fetch(origin + route);
  if (!response.ok) {
    if (route === '/') throw new Error(`Home page returned ${response.status}`);
    console.warn(`Skipped ${route}: ${response.status}`);
    continue;
  }
  const html = (await response.text()).replace(/<script\b[\s\S]*?<\/script>/g, '');
  for (const [, link] of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g))
    if (!link.startsWith('//') && !link.startsWith('/admin') && !seen.has(link)) { seen.add(link); queue.push(link); }
  const dir = path.join('out', route);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'index.html'), rebase(html));
}
await cp('public', 'out', { recursive: true });
await cp('.next/static', 'out/_next/static', { recursive: true });
for (const file of await readdir('out/_next/static', { recursive: true }))
  if (file.endsWith('.css')) {
    const full = path.join('out/_next/static', file);
    await writeFile(full, rebase(await readFile(full, 'utf8')));
  }
console.log(`Exported ${seen.size} pages`);
