"use client";
/**
 * The photo grids of the Gallery page and the viewer that opens when a photo is clicked.
 * Each album shows its first photos, with a button to show the rest. In the viewer, the arrows (or the
 * left and right keys, or a swipe on a phone) move through the album, and Escape or the cross closes it.
 * The viewer is the browser's own <dialog>, so keyboard focus behaves the way people expect.
 */
import { useEffect, useRef, useState } from "react";
import type { GalleryAlbum } from "@/lib/galleryFolders";

const INITIALLY_SHOWN = 12; // photos shown per album before "Show all"

export function GalleryBoard({ albums }: { albums: GalleryAlbum[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<number | null>(null);
  const [open, setOpen] = useState<{ album: number; index: number } | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  // Open or close the viewer to match the chosen photo.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const album = open ? albums[open.album] : null;
  const photo = open && album ? album.images[open.index] : null;
  const count = album?.images.length ?? 0;

  // Move to the next (+1) or previous (-1) photo of the album, wrapping round at the ends.
  const go = (step: number) => setOpen((o) => (o ? { album: o.album, index: (o.index + step + albums[o.album].images.length) % albums[o.album].images.length } : o));

  return (
    <>
      {albums.map((a, ai) => {
        const showAll = expanded[a.slug] || a.images.length <= INITIALLY_SHOWN;
        const visible = showAll ? a.images : a.images.slice(0, INITIALLY_SHOWN);
        return (
          <section key={a.slug} id={a.slug} className="gallery-album" aria-labelledby={`${a.slug}-title`}>
            <h2 id={`${a.slug}-title`} className="gallery-title">{a.title}</h2>
            <div className="photo-grid">
              {visible.map((p, i) => (
                <button key={p.src} type="button" className="photo-tile" onClick={() => setOpen({ album: ai, index: i })} aria-label={`Open photo ${i + 1} of ${a.images.length}, ${a.title}`}>
                  <img src={p.src} alt={p.alt} loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
            {a.images.length > INITIALLY_SHOWN ? (
              <button type="button" className="btn-small photo-more" onClick={() => setExpanded((e) => ({ ...e, [a.slug]: !showAll }))}>
                {showAll ? "Show fewer photos" : `Show all ${a.images.length} photos`}
              </button>
            ) : null}
          </section>
        );
      })}

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label="Photo viewer"
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(null); // the dark area closes it
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1);
          if (e.key === "ArrowRight") go(1);
        }}
      >
        {photo && album ? (
          <>
            <button type="button" className="lightbox-close" onClick={() => setOpen(null)} aria-label="Close">×</button>
            {count > 1 ? <button type="button" className="lightbox-nav lightbox-prev" onClick={() => go(-1)} aria-label="Previous photo">‹</button> : null}
            <figure
              className="lightbox-figure"
              onTouchStart={(e) => { swipeStart.current = e.touches[0].clientX; }}
              onTouchEnd={(e) => {
                if (swipeStart.current === null) return;
                const dx = e.changedTouches[0].clientX - swipeStart.current;
                swipeStart.current = null;
                if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
              }}
            >
              <img className="lightbox-image" src={photo.src} alt={photo.alt} />
              <figcaption>{album.title} · {open!.index + 1} / {count}</figcaption>
            </figure>
            {count > 1 ? <button type="button" className="lightbox-nav lightbox-next" onClick={() => go(1)} aria-label="Next photo">›</button> : null}
          </>
        ) : null}
      </dialog>
    </>
  );
}
