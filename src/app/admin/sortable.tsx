'use client';
import { Children, useState, useTransition, type ReactNode } from 'react';
import { reorder } from './actions';

// Drag a section by its handle. Up and down buttons cover touch screens.
export function Sortable({ ids, children }: { ids: string[]; children: ReactNode }) {
  const [from, setFrom] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div aria-busy={pending}>
      {Children.toArray(children).map((child, i) => {
        const id = ids[i] ?? '';
        return (
          <div key={id} className="sortable" onDragOver={e => { if (from) e.preventDefault(); }}
            onDrop={e => {
              e.preventDefault();
              if (!from || from === id) return;
              const next = ids.filter(x => x !== from);
              next.splice(ids.indexOf(id), 0, from);
              start(() => reorder(next));
            }}>
            <span className="handle" draggable onDragStart={e => { e.dataTransfer.setData('text/plain', id); setFrom(id); }}
              onDragEnd={() => setFrom(null)} title="Drag to move">⠿</span>
            {child}
          </div>
        );
      })}
    </div>
  );
}
