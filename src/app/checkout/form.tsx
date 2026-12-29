'use client';
import { startTransition, useActionState, useEffect, useState } from 'react';
import { save, useCart } from '@/features/cart/cart';
import { placeOrder } from './actions';
import { dials } from './amount';

const fields = [['name', 'Full name', 'text'], ['email', 'Email', 'email'],
  ['country', 'Country', 'text'], ['city', 'City or area', 'text'], ['address', 'Building, floor and apartment', 'text']] as const;

export function CheckoutForm() {
  const lines = useCart();
  const [dial, setDial] = useState('971');
  const digits = dials.find(d => d[0] === dial)?.[1] ?? 9;
  const [result, action, pending] = useActionState(placeOrder, '');
  useEffect(() => { if (result === 'ok') save([]); }, [result]);
  if (result === 'ok') return <div className="shop-box"><h1>Order placed</h1><p>Pay with cash on delivery.</p><a href="/">Continue shopping</a></div>;
  return (
    <form className="shop-box" onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }}>
      <h1>Delivery address</h1>
      {fields.map(([name, label, type]) => <label key={name}>{label}<input name={name} type={type} required /></label>)}
      <label>Mobile number<span className="phone">
        <select name="dial" aria-label="Country code" value={dial} onChange={e => setDial(e.target.value)}>
          {dials.map(([code, , name]) => <option key={code} value={code}>+{code} {name}</option>)}
        </select>
        <input name="phone" type="tel" inputMode="numeric" required pattern={`\\d{${digits}}`} title={`Enter ${digits} digits, without the country code`} />
      </span></label>
      <input type="hidden" name="lines" value={JSON.stringify(lines)} />
      <h2>Payment</h2>
      <label className="pay"><input type="radio" checked readOnly /> Cash on delivery</label>
      {result && <p role="alert">{result}</p>}
      <button className="primary" disabled={pending || !lines.length}>Place order</button>
    </form>
  );
}
