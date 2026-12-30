'use client';
import { sized } from '@/features/home/menu';
import { amount, save, useCart } from '@/features/cart/cart';

export function CartView() {
  const lines = useCart();
  if (!lines.length) return <div className="shop-box"><h1>Your cart is empty</h1><a href="/">Continue shopping</a></div>;
  const total = lines.reduce((n, l) => n + amount(l.price) * l.qty, 0);
  return (
    <div className="shop-box">
      <h1>Your cart</h1>
      {lines.map((l, i) => (
        <article key={`${l.id}${l.size}${l.color}`} className="line">
          {l.image ? <img src={sized(l.image, 'thumb')} alt="" /> : <span />}
          <div>
            <a href={`/product/${l.id}`}>{l.name}</a>
            {l.color && <span>Colour: {l.color}</span>}{l.size && <span>Size: {l.size}</span>}
            <strong>{l.price}</strong>
            <div className="line-actions">
              <select aria-label="Quantity" value={l.qty} onChange={e => save(lines.map((x, n) => n === i ? { ...x, qty: Number(e.target.value) } : x))}>
                {Array.from({ length: 10 }, (_, n) => <option key={n}>{n + 1}</option>)}
              </select>
              <button type="button" onClick={() => save(lines.filter((_, n) => n !== i))}>Remove</button>
            </div>
          </div>
        </article>
      ))}
      <p className="total"><span>Total</span><strong>{total.toFixed(2)}</strong></p>
      <a className="primary" href="/checkout">Proceed to checkout</a>
    </div>
  );
}
