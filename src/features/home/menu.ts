import type { Menu } from './schema';
export const safeLink = (v: string) => (/^(\/(?!\/)|https:\/\/)/.test(v) ? v : '/');

export function parseMenu(input: string): Menu {
  const menu: Menu = [];
  for (const line of input.split('\n').map(l => l.trim()).filter(Boolean)) {
    const top = menu[menu.length - 1];
    if (line.startsWith('#') && top) top.columns.push({ heading: line.slice(1).trim(), links: [] });
    else {
      const [label = '', link = ''] = line.replace(/^[-#]\s*/, '').split('|').map(p => p.trim());
      if (line.startsWith('-') && top) {
        if (!top.columns.length) top.columns.push({ heading: '', links: [] });
        top.columns[top.columns.length - 1]?.links.push({ label, link: safeLink(link) });
      } else menu.push({ label, link: safeLink(link), columns: [] });
    }
  }
  return menu;
}
export const formatMenu = (menu: Menu) => menu.flatMap(m => [`${m.label} | ${m.link}`,
  ...m.columns.flatMap(c => [...(c.heading ? [`# ${c.heading}`] : []), ...c.links.map(l => `- ${l.label} | ${l.link}`)])]).join('\n');
export const slug = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Links left as "/" open the collection with the same name.
export const hrefFor = (link: string, name: string) => (link !== '/' ? link : /^(terms|privacy|refund|shipping-policy|contact)/.test(slug(name)) ? `/pages/${slug(name)}` : slug(name) === 'home' ? '/' : `/collections/${slug(name)}`);
// Uploads named "-v.webp" also have smaller, pre-cropped copies.
export const sized = (url: string, size: 'thumb' | 'banner') =>
  /^\/uploads\/.+-v\.webp$/.test(url) ? url.replace(/\.webp$/, `-${size}.webp`) : url;
