import { z } from 'zod';
export const types = ['hero', 'banner', 'products', 'categories', 'cards', 'story', 'testimonials', 'features'] as const;
const item = z.object({ id: z.string(), name: z.string(), text: z.string(), badge: z.string(), link: z.string(), image: z.string(),
  images: z.array(z.string()).default([]), colors: z.string().default(''), sizes: z.string().default(''), stock: z.string().default(''), details: z.string().default(''), shipping: z.string().default(''), specs: z.string().default(''), createdAt: z.number().default(0) });
const section = z.object({ id: z.string(), type: z.enum(types), title: z.string().min(1), text: z.string(),
  button: z.string(), link: z.string(), image: z.string(), items: z.array(item),
  source: z.string().default(''), picks: z.array(z.string()).default([]), hidden: z.boolean().default(false), limit: z.number().int().min(0).default(0) });
const menu = z.array(z.object({ label: z.string(), link: z.string(),
  columns: z.array(z.object({ heading: z.string(), links: z.array(z.object({ label: z.string(), link: z.string() })) })) }));
export const siteSchema = z.object({ pages: z.array(z.object({ slug: z.string(), title: z.string(), body: z.string() })).default(
  ['Terms and conditions', 'Privacy policy', 'Refund/Cancellation policy', 'Shipping policy', 'Contact us'].map(title => ({
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), title, body: 'Add your text in admin.' }))), logo: z.string().default(''), sections: z.array(section), collections: z.array(section).default([]), header: menu, footer: menu });
export type Site = z.infer<typeof siteSchema>;
export type Section = Site['sections'][number];
export type Item = Section['items'][number];
export type Menu = Site['header'];
