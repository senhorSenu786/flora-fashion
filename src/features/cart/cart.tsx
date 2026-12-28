'use client';
import { useEffect, useState } from 'react';

export type Line = { id: string; name: string; price: string; image: string; color: string; size: string; qty: number };
export const amount = (v: string) => Number(v.replace(/,/g, '').match(/\d+(\.\d+)?/)?.[0] ?? 0);

function read(): Line[] {
  try { const v = JSON.parse(localStorage.getItem('cart') ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
export function save(lines: Line[]) {
  try { localStorage.setItem('cart', JSON.stringify(lines)); } catch {}
  window.dispatchEvent(new Event('cart'));
}
export function useCart() {
  const [lines, setLines] = useState<Line[]>([]);
  useEffect(() => {
    const update = () => setLines(read());
    update();
    window.addEventListener('cart', update);
    return () => window.removeEventListener('cart', update);
  }, []);
  return lines;
}
export function CartIcon() {
  const count = useCart().reduce((n, l) => n + l.qty, 0);
  return (
    <a href="/cart" className="cart-icon" aria-label={`Cart, ${count} items`}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2" /></svg>
      {count > 0 && <b>{count}</b>}
    </a>
  );
}
export function AddToCart({ product, color }: { product: Pick<Line, 'id' | 'name' | 'price' | 'image'>; color: string }) {
  if (!amount(product.price)) return <button disabled>Price coming soon</button>;
  return (
    <button type="button" className="add" onClick={() => {
      const size = document.querySelector<HTMLInputElement>('input[name="size"]:checked')?.value ?? '';
      const lines = read();
      const same = lines.find(l => l.id === product.id && l.size === size && l.color === color);
      if (same) same.qty = Math.min(10, same.qty + 1);
      else lines.push({ ...product, size, color, qty: 1 });
      save(lines);
      window.location.href = '/cart';
    }}>Add to cart</button>
  );
}
