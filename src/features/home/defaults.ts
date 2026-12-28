import type { Item, Section, Site } from './schema';
import { parseMenu } from './menu';

const items = (prefix: string, rows: string[]): Item[] => rows.map((row, i) => {
  const [name = '', text = '', badge = ''] = row.split('|');
  return { id: `${prefix}-${i}`, name, text, badge, link: '/', image: '', images: [], colors: '', sizes: '', stock: '', details: '', shipping: '', specs: '', createdAt: 0 };
});
const s = (id: string, type: Section['type'], title: string, rows: string[] = [], text = '', button = ''): Section =>
  ({ id, type, title, text, button, link: '/', image: '', items: items(id, rows), source: '', picks: [], hidden: false, limit: 0 });

export const defaults: Site = {
  pages: ['Terms and conditions', 'Privacy policy', 'Refund/Cancellation policy', 'Shipping policy', 'Contact us']
    .map(title => ({ slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), title, body: 'Add your text in admin.' })),
  logo: '',
  sections: [
    s('hero', 'hero', 'Dressed in tradition. Styled for today.', [], 'From everyday elegance to special occasion styles, find your Flora favourite.', 'Shop now'),
    s('new', 'products', 'New arrivals', ['Crape co-ords', 'Hand worked aline top and dupatta|Rs. 1,095.00', 'Hand worked slitted top and dupatta', 'Crepe kaftan tops|Rs. 1,500.00'], '', 'View all'),
    s('cat', 'categories', 'Shop by category', ['Saree', 'Lehengas', 'Salwar suits', 'Kurtis']),
    s('best', 'products', 'Best sellers', ['Hand worked long tops', 'Semi raw silk top and dupatta', 'Unstitched salwar suits', 'Anarkali tops'], '', 'View all'),
    s('sale', 'banner', 'Festive fashion sale', [], 'Up to 50% off on sarees, lehengas & ethnic styles', 'Shop the sale'),
    s('unstitched', 'products', 'The art of unstitched elegance', ['Silk saree||Sold Out', 'Embroidered suit material||Sold Out', 'Brown suit material||Sold Out', 'Red suit material'], '', 'View all'),
    s('fabric', 'categories', 'The fabric edit', ['Chikankari elegance', 'Banarasi heritage', 'Chanderi charm', 'Cotton classics', 'Silk stories']),
    s('story', 'story', 'Flora Fashion', [], 'Add your brand story here: when you started, where your stores are and what you sell.', 'Read more'),
    s('sarees', 'cards', 'The saree edit', ['Banarasi sarees|Rich weaves crafted for grand celebrations.', 'Semi silk saree|A perfect blend of tradition and comfort.', 'Kanjivaram saree|Heritage weaves for a royal you.'], 'Curated drapes for weddings, festivities, and timeless celebrations.', 'Shop now'),
    s('grand', 'banner', 'Grand festive edit', [], 'Exclusive offers on premium ethnic styles', 'Shop the sale'),
    s('reviews', 'testimonials', 'Testimonials', ['Customer name|Replace with a real customer review.', 'Customer name|Replace with a real customer review.']),
    s('features', 'features', 'Why shop with us', ['Worldwide shipping|Delivering your favourite styles safely across the globe.', 'Premium quality|Carefully curated ethnic styles.', 'Secure payments|Safe and trusted payment options.']),
  ],
  collections: [s('saree', 'products', 'Saree', ['Semi silk saree|Rs. 999.00', 'Banarasi saree|Rs. 2,499.00', 'Cotton saree|Rs. 899.00'])],
  header: parseMenu(`Home
New arrivals
Shop
# Sarees
- All Sarees
- Kanjivaram Sarees
- Designer Sarees
- Soft Silk Sarees
- Semi Silk Sarees
- Banarasi Sarees
- Semi Banarasi Sarees
- Cotton Sarees
- Linen Sarees
- Georgette Sarees
- Organza Sarees
- Chiffon Sarees
- Tissue Sarees
- Ajrakh Sarees
- Daily Wear Sarees
# Salwar Suits
- All Salwar Suits
- Unstitched Salwar Suits
- Ready-to-Wear Salwar Sets
- Casual Wear Salwar Sets
- Tussar Salwar Suits
- Organza Salwar Sets
- Georgette Salwar Suits
- Cotton Salwar Suits
- Semi Silk Salwar Suits
- Banarasi Salwar Suits
- Ajrakh Salwar Suits
- Modal Salwar Suits
- Chikankari Salwar Suits
- Chanderi Silk Salwar Suits
- Tissue Salwar Suits
- Party Wear Salwar
# Kurtis & Tops
- All Kurtis
- Georgette Kurtis
- Cotton Kurtis
- Semi Silk Kurtis
- Printed Kurtis
- Chikankari Kurtis
- Modal Kurtis
- Casual Wear Kurtis
- A-Line Tops
# Unstitched Materials
- All Unstitched Materials
- Cotton Materials
- Tussar Materials
- Cotton Rayon Materials
- Kurtha Materials
# Ready-Made
- All Ready-Made
- Georgette Ready-Made
- Cotton Ready-Made
- Semi Silk Ready-Made
- Printed Ready-Made
- Chikankari Ready-Made
# More
- Lehengas
- Dupattas
Collections
Flora exclusives
- Designer sarees
- In-house collection
Best sellers`),
  footer: parseMenu(`Shop
- Dupatta
- Kurtis
- Lehengas
- Saree
Customer service policy
- Terms and conditions
- Privacy policy
- Refund/Cancellation policy
- Shipping policy
- Contact us`),
};
