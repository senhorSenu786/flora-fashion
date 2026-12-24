import { slug } from './menu';
import type { Section, Site } from './schema';

const guesses: [RegExp, string][] = [[/saree/i, 'Saree'], [/lehenga/i, 'Lehengas'],
  [/salwar|suit/i, 'Salwar suits'], [/kurti|top|kaftan|co-ord/i, 'Kurtis']];

// Moves products typed into home sections into categories, and gives every home category card a category.
export function migrate(site: Site): Site {
  const category = (title: string, image = ''): Section | undefined => {
    const id = slug(title);
    if (!id || site.sections.some(s => s.id === id)) return undefined;
    let found = site.collections.find(c => c.id === id);
    if (!found) {
      found = { id, type: 'products', title, text: '', button: '', link: '/', image, items: [],
        source: '', picks: [], hidden: false, limit: 0 };
      site.collections.push(found);
    }
    return found;
  };
  for (const s of site.sections) {
    if (s.type === 'categories' || s.type === 'cards') s.items.forEach(x => category(x.name, x.image));
    if (s.type !== 'products' || !s.items.length) continue;
    const moved = new Set<string>();
    for (const item of s.items) {
      const target = category(guesses.find(([re]) => re.test(item.name))?.[1] ?? 'Uncategorised');
      if (!target) continue;
      target.items.push(item);
      moved.add(item.id);
    }
    s.picks.push(...moved);
    s.items = s.items.filter(x => !moved.has(x.id));
    s.source ||= 'picked';
  }
  return site;
}
