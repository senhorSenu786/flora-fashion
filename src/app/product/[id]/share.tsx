'use client';
import { useState } from 'react';

export function Share({ name }: { name: string }) {
  const [note, setNote] = useState('');
  return (
    <div className="share">
      <button type="button" onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.href)}`, '_blank', 'noopener')}>Share on Facebook</button>
      <button type="button" onClick={async () => {
        // Instagram has no web share link: use the phone's share sheet, otherwise copy the link.
        try {
          if (navigator.share) await navigator.share({ title: name, url: location.href });
          else { await navigator.clipboard.writeText(location.href); setNote('Link copied. Paste it into Instagram.'); }
        } catch {}
      }}>Share to Instagram</button>
      <p role="status">{note}</p>
    </div>
  );
}
