"use client";
/**
 * The "Next service" card under the homepage banner: the title, when it is, and a live countdown.
 * The countdown starts ticking once the page is open in the browser (so it is always correct, however long
 * ago the page was built). While the service is on, the countdown is replaced by "Happening now".
 */
import { useEffect, useState } from "react";

export type NextService = {
  title: string;
  whenText: string; // "Sunday, November 15 · 9:00 AM – 11:30 AM EST"
  formatLabel: string; // "Hybrid"
  startsAt: string; // ISO time
  live: boolean;
  watchUrl?: string; // online link, used while it is live
  mapUrl?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

export function NextServiceCard({ service }: { service: NextService }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const left = now === null ? null : Math.max(0, Date.parse(service.startsAt) - now);
  const started = service.live || (left !== null && left === 0);
  const parts = left === null ? null : [
    [pad(Math.floor(left / 86_400_000)), "days"],
    [pad(Math.floor(left / 3_600_000) % 24), "hrs"],
    [pad(Math.floor(left / 60_000) % 60), "min"],
    [pad(Math.floor(left / 1000) % 60), "sec"],
  ];

  return (
    <div className="home-next-card">
      <div className="home-next-info">
        <span className="home-next-label">{started ? "Happening now" : "Next service"}</span>
        <h2>{service.title}</h2>
        <p>{service.whenText} · {service.formatLabel}</p>
      </div>

      <div className="home-countdown" aria-live="off">
        {started ? (
          <span className="home-now">Join us now</span>
        ) : (
          parts?.map(([n, u]) => (
            <div key={u} className="home-count-box">
              <strong>{n}</strong>
              <span>{u}</span>
            </div>
          ))
        )}
      </div>

      <div className="home-next-actions">
        {service.live && service.watchUrl ? (
          <a href={service.watchUrl} target="_blank" rel="noopener noreferrer" className="home-btn home-btn-blue">Watch live</a>
        ) : (
          <a href="/events" className="home-btn home-btn-blue">Event details</a>
        )}
        {service.mapUrl ? <a href={service.mapUrl} target="_blank" rel="noopener noreferrer" className="home-btn home-btn-line">Directions</a> : null}
      </div>
    </div>
  );
}
