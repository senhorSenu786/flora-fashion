'use server';
import { z } from 'zod';
import { getSite, saveOrder } from '@/features/home/store';
import { amount, validPhone } from './amount';

const text = z.string().trim().min(2).max(120);
const order = z.object({ name: text, dial: z.string(), phone: z.string().trim(), email: z.email(), country: text,
  city: text, address: text, lines: z.array(z.object({ id: z.string(), size: z.string().max(30), color: z.string().max(60), qty: z.number().int().min(1).max(10) })).min(1).max(30) });

export async function placeOrder(_: string, f: FormData): Promise<string> {
  // Orders are kept in a local file, so they are development only until a database exists.
  if (process.env.NODE_ENV === 'production') return 'Online ordering is not open yet.';
  let lines: unknown;
  try { lines = JSON.parse(String(f.get('lines'))); } catch { return 'Your cart could not be read.'; }
  const input = order.safeParse({ ...Object.fromEntries(f), lines });
  if (!input.success) return `Please check: ${input.error.issues.map(i => i.path[0]).join(', ')}`;
  if (!validPhone(input.data.dial, input.data.phone)) return 'Please check the mobile number for the selected country code.';
  const { collections } = await getSite();
  const products = collections.flatMap(c => c.items);
  // Names and prices come from the server, never from the browser.
  const priced = input.data.lines.map(l => ({ ...l, product: products.find(p => p.id === l.id) }));
  if (priced.some(l => !l.product || !amount(l.product.text))) return 'An item in your cart is no longer available.';
  await saveOrder({ id: crypto.randomUUID().slice(0, 8), date: new Date().toISOString(), ...input.data, phone: `+${input.data.dial}${input.data.phone}`, payment: 'Cash on delivery',
    lines: priced.map(l => ({ id: l.id, size: l.size, color: l.color, qty: l.qty, name: l.product!.name, price: l.product!.text })) });
  return 'ok';
}
