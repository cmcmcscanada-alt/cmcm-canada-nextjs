"use client";
/**
 * The cards of the Events page, and the popup that opens when one is clicked.
 * A card shows only the picture, the title and the date or time. The popup shows everything else:
 * the full flyer, the theme, the description (with its links clickable), the place with Directions,
 * the online links and "Add to calendar".
 * The popup is the browser's own <dialog>, so the Escape key, tapping outside it, and keyboard
 * focus all behave the way people expect.
 */
import { useEffect, useRef, useState } from "react";
import { Linkified } from "@/lib/Linkify";
import type { CardGroup, CardItem } from "./types";

export function EventsBoard({ groups }: { groups: CardGroup[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = groups.flatMap((g) => g.items).find((i) => i.id === openId) ?? null;

  // Open or close the popup to match which card is chosen.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      {groups.map((g) => (
        <section key={g.title} className="events-group">
          <h2 className="events-heading">{g.title}</h2>
          <div className="events-grid">
            {g.items.map((item) => (
              <button key={item.id} type="button" className="event-card" onClick={() => setOpenId(item.id)} aria-haspopup="dialog">
                <Picture item={item} />
                <span className="event-card-body">
                  <span className="event-title">{item.title}</span>
                  <span className="event-time">{item.timeLine}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}

      <dialog
        ref={dialogRef}
        className="event-modal"
        aria-labelledby="event-modal-title"
        onClose={() => setOpenId(null)}
        // Tapping the dark area around the popup closes it.
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpenId(null);
        }}
      >
        <button type="button" className="event-modal-close" onClick={() => setOpenId(null)} aria-label="Close">
          ×
        </button>
        {open ? <EventDetails item={open} /> : null}
      </dialog>
    </>
  );
}

// The picture at the top of a card: the flyer fills the box, or a blue block with the date if there is none.
function Picture({ item }: { item: CardItem }) {
  if (item.imageUrl) return <img className="event-image" src={item.imageUrl} alt={`${item.title} flyer`} loading="lazy" />;
  const ph = item.placeholder;
  return (
    <span className="event-image event-image-empty" aria-hidden="true">
      <span>{ph?.top}</span>
      <strong className={ph?.word ? "event-image-word" : undefined}>{ph?.main}</strong>
    </span>
  );
}

// Everything about one program.
export function EventDetails({ item }: { item: CardItem }) {
  return (
    <div className="event-modal-inner">
      {item.imageUrl ? (
        <a href={item.imageUrl} target="_blank" rel="noopener noreferrer" className="event-modal-image-link" aria-label="Open the flyer full size">
          <img className="event-modal-image" src={item.imageUrl} alt={`${item.title} flyer`} />
        </a>
      ) : null}

      <div className="event-modal-body">
        <div className="event-tags">
          <span className="pill">{item.formatLabel}</span>
          {item.state === "live" ? <span className="pill pill-live">Happening now</span> : null}
          {item.state === "soon" ? <span className="pill pill-soon">Starting soon</span> : null}
        </div>

        <h2 id="event-modal-title" className="event-modal-title">{item.title}</h2>
        {item.theme ? <p className="event-theme">{item.theme}</p> : null}
        <p className="event-time">{item.timeLine}</p>
        {item.nextLine ? <p className="event-next">{item.nextLine}</p> : null}

        {item.description ? (
          <p className="event-description">
            <Linkified text={item.description} />
          </p>
        ) : null}

        {item.place ? (
          <div className="event-place">
            <strong>Where</strong>
            <p>
              {item.place.name ? <strong>{item.place.name}</strong> : null}
              {item.place.name && item.place.address ? <br /> : null}
              {item.place.address}
              {item.place.mapUrl ? (
                <>
                  {" "}
                  <a href={item.place.mapUrl} target="_blank" rel="noopener noreferrer" className="text-link">Directions</a>
                </>
              ) : null}
            </p>
          </div>
        ) : null}

        {item.online ? (
          <div className="event-online">
            <strong>Join online</strong>
            <div className="event-links">
              {item.online.platforms.map((p) =>
                item.online!.live && p.url ? (
                  <a key={p.key} href={p.url} target="_blank" rel="noopener noreferrer" className="btn-small btn-small-solid">
                    {p.key === "zoom" ? `Join on ${p.name}` : `Watch on ${p.name}`}
                  </a>
                ) : (
                  <span key={p.key} className="pill pill-soft">{p.name}</span>
                ),
              )}
            </div>
            {item.online.live ? null : <p className="event-note">Online links open when the event starts.</p>}
          </div>
        ) : null}

        <div className="event-actions">
          <a href={item.calendarUrl} target="_blank" rel="noopener noreferrer" className="btn-small">Add to calendar</a>
        </div>
      </div>
    </div>
  );
}
