'use client';

// Choosing an option applies it at once. Search applies on Enter.
export function Filters({ q, sort, size }: { q: string; sort: string; size: number }) {
  return (
    <form className="filters" key={`${q}|${sort}|${size}`}
      onChange={e => { if (e.target instanceof HTMLSelectElement) e.currentTarget.requestSubmit(); }}>
      <input type="search" name="q" defaultValue={q} placeholder="Search products" aria-label="Search products" />
      <label>Show <select name="show" defaultValue={size}><option>12</option><option>24</option><option>48</option></select></label>
      <select name="sort" defaultValue={sort} aria-label="Sort by">
        <option value="">Featured</option><option value="low">Price, low to high</option>
        <option value="high">Price, high to low</option><option value="name">Name</option>
      </select>
    </form>
  );
}
