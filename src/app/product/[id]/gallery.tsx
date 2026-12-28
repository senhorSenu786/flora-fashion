'use client';
import { useEffect, useRef, useState } from 'react';

// Swipe on phones, arrows and dots with a mouse.
export function Gallery({ photos, name, start }: { photos: string[]; name: string; start: number }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const go = (i: number, behavior: ScrollBehavior = 'smooth') => {
    const box = track.current;
    const slide = box?.children[i] as HTMLElement | undefined;
    if (box && slide) box.scrollTo({ left: slide.offsetLeft - (i ? box.clientWidth - slide.clientWidth : 0), behavior });
  };
  useEffect(() => { go(start, 'auto'); setAt(start); }, [start]);
  return (
    <div className="gallery-view">
      <div className="track" ref={track} onScroll={e => {
        const box = e.currentTarget;
        const max = box.scrollWidth - box.clientWidth;
        if (max > 0) setAt(Math.round((box.scrollLeft / max) * (photos.length - 1)));
      }}>
        {photos.length
          ? photos.map((p, i) => <img key={p} src={p} alt={`${name}, photo ${i + 1}`} />)
          : <span className="photo" />}
      </div>
      {photos.length > 1 && (<>
        <button type="button" className="arrow prev" disabled={at === 0} onClick={() => go(at - 1)} aria-label="Previous photo">‹</button>
        <button type="button" className="arrow next" disabled={at >= photos.length - 1} onClick={() => go(at + 1)} aria-label="Next photo">›</button>
        <div className="dots">{photos.map((p, i) => <button type="button" key={p} aria-current={i === at} onClick={() => go(i)} aria-label={`Photo ${i + 1}`} />)}</div>
      </>)}
    </div>
  );
}
