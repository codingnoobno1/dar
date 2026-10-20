"use client";

import { useState } from "react";

export function PropertyGallery({ images }: { images: string[] }) {
  const photos = images.length ? images : [];
  const [index, setIndex] = useState(0);
  const current = photos[index] ?? "";
  const side = photos.slice(0, 4);
  const extra = Math.max(0, photos.length - 4);
  const step = (delta: number) => setIndex((value) => (value + delta + photos.length) % photos.length);

  if (!photos.length) {
    return <div className="flex h-80 items-center justify-center rounded-2xl bg-[#e7eeef] text-sm text-muted">No photos on this listing.</div>;
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_112px]">
      <div className="relative">
        <img src={current} alt="" className="h-80 w-full rounded-2xl object-cover sm:h-[420px]" />
        {photos.length > 1 ? (
          <>
            <button className="icon-btn absolute top-1/2 left-3 -translate-y-1/2" type="button" aria-label="Previous photo" onClick={() => step(-1)}>‹</button>
            <button className="icon-btn absolute top-1/2 right-3 -translate-y-1/2" type="button" aria-label="Next photo" onClick={() => step(1)}>›</button>
          </>
        ) : null}
        <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2 py-1 text-xs text-white">{index + 1} / {photos.length}</span>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-1 sm:grid-rows-4">
        {side.map((image, thumb) => {
          const last = thumb === side.length - 1 && extra > 0;
          return (
            <button key={`${image}-${thumb}`} type="button" className={`relative overflow-hidden rounded-xl ${thumb === index ? "ring-2 ring-teal" : ""}`} onClick={() => setIndex(last ? 4 : thumb)} aria-label={last ? `Show ${extra} more photos` : `Photo ${thumb + 1}`}>
              <img src={image} alt="" className="h-20 w-full object-cover sm:h-full" />
              {last ? <span className="absolute inset-0 grid place-items-center bg-black/45 text-sm font-semibold text-white">+{extra} {extra === 1 ? "photo" : "photos"}</span> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
