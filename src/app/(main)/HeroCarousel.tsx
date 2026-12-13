"use client";

import { useEffect, useState } from "react";

export function HeroCarousel({ images }: { images: string[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    const interval = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % images.length);
    }, 12_000);
    return () => window.clearInterval(interval);
  }, [images.length]);

  return (
    <div className="hero-slides" aria-hidden="true">
      {images.map((src, index) => (
        <div
          key={src}
          className={`hero-slide${index === activeIndex ? " hero-slide-active" : ""}`}
          style={{ backgroundImage: `url('${src}')` }}
        />
      ))}
    </div>
  );
}
