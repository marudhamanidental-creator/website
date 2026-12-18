"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Fades content up as it scrolls into view (CSS transition + IntersectionObserver, no animation library).
 * Content is visible in the HTML and without JavaScript; only blocks still below the screen
 * are hidden on load and then revealed, so nothing on screen flickers.
 */
export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return; // already on screen
    el.classList.add("reveal");
    if (delay) el.style.transitionDelay = `${delay}s`;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add("reveal-in");
        io.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);

  return <div ref={ref} className={className}>{children}</div>;
}
