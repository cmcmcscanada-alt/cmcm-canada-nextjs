"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function ScrollReveal() {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (previousPathname.current !== pathname) {
      window.scrollTo(0, 0);
      previousPathname.current = pathname;
    }

    const site = document.querySelector(".public-site");
    if (!site || !("IntersectionObserver" in window)) return;

    const revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.01, rootMargin: "0px" });

    const observeSections = () => {
      site.querySelectorAll<HTMLElement>("main section:not(.hero-section):not(.scroll-reveal)").forEach((section) => {
        const bounds = section.getBoundingClientRect();
        const alreadyInView = bounds.top < window.innerHeight && bounds.bottom > 0;
        section.classList.add("scroll-reveal");
        if (alreadyInView) {
          section.classList.add("is-visible");
        } else {
          revealObserver.observe(section);
        }
      });
    };

    site.querySelectorAll("main section.scroll-reveal").forEach((section) => {
      section.classList.remove("scroll-reveal", "is-visible");
    });
    observeSections();
    const pageObserver = new MutationObserver(observeSections);
    pageObserver.observe(site, { childList: true, subtree: true });

    return () => {
      pageObserver.disconnect();
      revealObserver.disconnect();
    };
  }, [pathname]);

  return null;
}
