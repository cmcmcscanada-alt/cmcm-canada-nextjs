"use client";

import { useEffect, useState, type CSSProperties } from "react";

type Greeting = "christmas" | "new-year";
type ParticleStyle = CSSProperties & {
  "--confetti-drift": string;
  "--confetti-rotation": string;
};

const CONFETTI = Array.from({ length: 42 }, (_, index) => ({
  left: `${(index * 47) % 100}%`,
  delay: `${(index % 14) * -0.19}s`,
  duration: `${3.8 + (index % 7) * 0.42}s`,
  drift: `${((index * 31) % 180) - 90}px`,
  rotation: `${((index * 67) % 600) - 300}deg`,
  color: ["#ffd166", "#ef476f", "#06d6a0", "#4cc9f0", "#ffffff", "#c77dff"][index % 6],
  shape: index % 3,
}));

export function SeasonalGreetingOverlay() {
  const [greeting, setGreeting] = useState<Greeting | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const now = new Date();
    const month = now.getMonth();
    const day = now.getDate();
    const todayGreeting: Greeting | null = month === 11 && day >= 24 && day <= 26
      ? "christmas"
      : month === 0 && day >= 1 && day <= 2
        ? "new-year"
        : null;
    if (todayGreeting) {
      setGreeting(todayGreeting);
      setVisible(true);
    }
    const dismiss = () => setVisible(false);
    window.addEventListener("scroll", dismiss, { once: true, passive: true });
    return () => window.removeEventListener("scroll", dismiss);
  }, []);

  if (!greeting) return null;
  const message = greeting === "christmas" ? "Merry Christmas" : "Happy New Year";

  return (
    <div className={`holiday-overlay holiday-overlay-${greeting}${visible ? " holiday-overlay-visible" : ""}`} aria-hidden="true">
      <div className="holiday-message">
        {Array.from(message).map((character, index) => (
          <span key={`${index}-${character}`} style={{ animationDelay: `${index * 75}ms` }}>{character === " " ? "\u00a0" : character}</span>
        ))}
      </div>
      {greeting === "new-year" ? (
        <div className="holiday-fireworks" aria-hidden="true">
          {Array.from({ length: 5 }, (_, index) => <span key={index} className={`holiday-firework holiday-firework-${index + 1}`} />)}
        </div>
      ) : null}
      <div className="holiday-particles">
        {CONFETTI.map((piece, index) => {
          const style: ParticleStyle = {
              left: piece.left,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              "--confetti-drift": piece.drift,
              "--confetti-rotation": piece.rotation,
              color: greeting === "christmas" ? ["#ffffff", "#dff4ff", "#b8e6ff", "#f4fbff", "#c8dcff"][index % 5] : undefined,
              backgroundColor: greeting === "new-year" ? piece.color : undefined,
          };
          return (
            <span key={index} className={`holiday-particle holiday-particle-shape-${piece.shape}`} style={style}>
              {greeting === "christmas" ? "❄" : null}
            </span>
          );
        })}
      </div>
    </div>
  );
}
