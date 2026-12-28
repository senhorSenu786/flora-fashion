'use client';
import { startTransition, useActionState, useEffect } from 'react';
import { save, useCart } from '@/features/cart/cart';
import { placeOrder } from './actions';

const fields = [['name', 'Full name', 'text'], ['phone', 'Mobile with country code', 'tel'], ['email', 'Email', 'email'],
  ['country', 'Country', 'text'], ['city', 'City or area', 'text'], ['address', 'Building, floor and apartment', 'text']] as const;

export function CheckoutForm() {
  const lines = useCart();
  const [result, action, pending] = useActionState(placeOrder, '');
  useEffect(() => { if (result === 'ok') save([]); }, [result]);
  if (result === 'ok') return <div className="shop-box"><h1>Order placed</h1><p>Pay with cash on delivery.</p><a href="/">Continue shopping</a></div>;
  return (
    <form className="shop-box" onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }}>
      <h1>Delivery address</h1>
      {fields.map(([name, label, type]) => <label key={name}>{label}<input name={name} type={type} required /></label>)}
      <input type="hidden" name="lines" value={JSON.stringify(lines)} />
      <h2>Payment</h2>
      <label className="pay"><input type="radio" checked readOnly /> Cash on delivery</label>
      {result && <p role="alert">{result}</p>}
      <button className="primary" disabled={pending || !lines.length}>Place order</button>
    </form>
  );
}
