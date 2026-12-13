"use client";

import { useEffect, useRef, useState } from "react";
import { EventDetails } from "./events/EventsBoard";
import type { CardItem } from "./events/types";

type HomeEvent = CardItem & { chip: string; summary: string };

export function HomeEventsBoard({ items }: { items: HomeEvent[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const activeItem = items.find((item) => item.id === openId) ?? null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeItem && !dialog.open) dialog.showModal();
    if (!activeItem && dialog.open) dialog.close();
  }, [activeItem]);

  return (
    <>
      <div className="home-events">
        {items.map((item) => (
          <button key={item.id} type="button" className="home-event home-event-button" onClick={() => setOpenId(item.id)} aria-haspopup="dialog">
            {item.imageUrl ? (
              <img className="home-event-image" src={item.imageUrl} alt={`${item.title} flyer`} loading="lazy" />
            ) : (
              <div className="home-event-image home-event-empty" aria-hidden="true">
                <span>{item.placeholder?.top}</span><strong>{item.placeholder?.main}</strong>
              </div>
            )}
            <span className="home-event-body">
              <span className="home-chips"><span className="home-chip home-chip-amber">{item.chip}</span><span className="home-chip">{item.formatLabel}</span></span>
              <strong className="home-event-title">{item.title}</strong>
              <span className="home-event-summary">{item.summary}</span>
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialogRef}
        className="event-modal"
        aria-labelledby="event-modal-title"
        onClose={() => setOpenId(null)}
        onClick={(event) => { if (event.target === event.currentTarget) setOpenId(null); }}
      >
        <button type="button" className="event-modal-close" onClick={() => setOpenId(null)} aria-label="Close">×</button>
        {activeItem ? <EventDetails item={activeItem} /> : null}
      </dialog>
    </>
  );
}
