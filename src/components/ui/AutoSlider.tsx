"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Phone-only auto-sliding row (a normal grid from `sm` up).
 * Advances every few seconds, pauses while the user touches it or when it is off-screen,
 * and stays still for people who prefer reduced motion.
 */
export function AutoSlider({ children, interval = 3800, className = "" }: { children: ReactNode; interval?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = Children.count(children);
  const pausedUntil = useRef(0);
  const visible = useRef(false);

  const slides = () => Array.from(ref.current?.children ?? []) as HTMLElement[];
  const goTo = (i: number) => {
    const el = ref.current, s = slides()[i];
    if (!el || !s) return;
    el.scrollTo({ left: s.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: "smooth" });
  };

  // Track which slide is in front (also when the user swipes).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const pad = parseFloat(getComputedStyle(el).paddingLeft);
      let best = 0, bd = Infinity;
      slides().forEach((s, i) => {
        const d = Math.abs(s.offsetLeft - pad - el.scrollLeft);
        if (d < bd) { bd = d; best = i; }
      });
      setActive(best);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; }, { threshold: 0.4 });
    io.observe(el);
    return () => { el.removeEventListener("scroll", onScroll); io.disconnect(); };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const phone = window.matchMedia("(max-width: 639px)");
    const id = window.setInterval(() => {
      if (!phone.matches || !visible.current || document.hidden || Date.now() < pausedUntil.current) return;
      goTo((active + 1) % count);
    }, interval);
    return () => window.clearInterval(id);
  }, [active, count, interval]);

  const pause = () => { pausedUntil.current = Date.now() + 7000; };

  return (
    <div>
      <div
        ref={ref}
        onPointerDown={pause}
        onTouchStart={pause}
        onFocusCapture={pause}
        className={`relative -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden ${className}`}
      >
        {children}
      </div>
      <div className="mt-1 flex justify-center sm:hidden">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Show slide ${i + 1} of ${count}`}
            aria-current={i === active ? "true" : undefined}
            onClick={() => { pause(); goTo(i); }}
            className="flex h-11 min-w-11 items-center justify-center"
          >
            <span aria-hidden className={`block h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-navy" : "w-1.5 bg-navy/25"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
