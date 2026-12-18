"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ToothFallback } from "./ToothFallback";

// The 3D bundle is code-split and only requested after first paint, so it never blocks content.
const ToothScene = dynamic(() => import("./ToothScene"), { ssr: false, loading: () => null });

type Mode = "pending" | "3d" | "static";

const STAGES = [
  { from: 0.22, to: 0.47, n: "01", title: "Crown — enamel & dentin", text: "Enamel is the hardest tissue in the body. Beneath it, dentin carries tiny tubules towards the nerve — which is why worn or decayed teeth feel sensitive." },
  { from: 0.47, to: 0.71, n: "02", title: "Pulp & root canals", text: "The pulp is the living core of the tooth. It runs down through the root canals — the space that is cleaned and sealed in root canal treatment." },
  { from: 0.71, to: 0.93, n: "03", title: "Nerves, vessels & bone", text: "Nerves and blood vessels enter at the root tip. The periodontal ligament and jaw bone hold the tooth firmly in place." },
];

function canRun3D() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return false;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return false;
    if (nav.deviceMemory !== undefined && nav.deviceMemory < 2) return false;
    return true;
  } catch {
    return false;
  }
}

export function Hero({ trust, city }: { trust: { value: string; suffix: string; label: string }[]; city: string }) {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [mode, setMode] = useState<Mode>("pending");
  const [stage, setStage] = useState(-1);
  const [p, setP] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);

  // Decide 3D vs static after first paint, during idle time.
  useEffect(() => {
    if (reduce) { setMode("static"); return; }
    const decide = () => setMode(canRun3D() ? "3d" : "static");
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(decide, { timeout: 1200 });
    else setTimeout(decide, 300);
  }, [reduce]);

  // Scroll-driven progress through GSAP ScrollTrigger (scrubbed for smoothness).
  useEffect(() => {
    if (mode !== "3d" || !section.current) return;
    let cleanup = () => {};
    let cancelled = false;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled || !section.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const state = { v: 0 };
      const tween = gsap.to(state, {
        v: 1,
        ease: "none",
        scrollTrigger: { trigger: section.current, start: "top top", end: "bottom bottom", scrub: 0.8 },
        onUpdate: () => {
          progress.current = state.v;
          setP(state.v);
          setStage(STAGES.findIndex((s) => state.v >= s.from && state.v < s.to));
        },
      });
      cleanup = () => { tween.scrollTrigger?.kill(); tween.kill(); };
    })();
    return () => { cancelled = true; cleanup(); };
  }, [mode]);

  const textOpacity = mode === "3d" ? Math.max(0, 1 - p * 6) : 1;
  const journey = mode === "3d" && p > 0.1;

  return (
    <section
      ref={section}
      aria-label="Introduction"
      className={`relative ${mode === "3d" ? "h-[230vh] lg:h-[340vh]" : "min-h-[100svh]"} bg-[radial-gradient(120%_80%_at_75%_30%,#FFFFFF_0%,#F7F5F0_45%,#EFEBE2_100%)]`}
    >
      <div className="sticky top-0 h-[100svh] min-h-[600px] overflow-hidden">
        {/* Soft lighting */}
        <div aria-hidden className="pointer-events-none absolute right-[-10%] top-[10%] size-[60vmax] rounded-full bg-teal/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute bottom-[-20%] left-[30%] size-[40vmax] rounded-full bg-champagne/15 blur-3xl" />

        {/* 3D / static visual: lower half on phones and tablets, right side on desktop; full screen once the journey starts */}
        <div
          className={`absolute inset-x-0 bottom-0 transition-[top,left] duration-700 ease-out lg:top-0 ${
            journey ? "top-16" : "top-[52%] sm:top-[46%]"
          }`}
        >
          {mode === "3d" && <ToothScene progress={progress} onReady={() => setSceneReady(true)} />}
          {(mode !== "3d" || !sceneReady) && (
            <div className={`absolute inset-0 flex items-center justify-center p-6 transition-opacity duration-700 lg:left-[46%] lg:py-24 ${mode === "3d" && sceneReady ? "opacity-0" : "opacity-100"}`}>
              <ToothFallback className="h-full max-h-[640px] w-auto drop-shadow-[0_30px_40px_rgba(24,52,72,0.12)]" />
            </div>
          )}
        </div>

        {/* Copy — server-rendered text, never waits for 3D */}
        <div
          className="container-x relative z-10 flex h-full flex-col pt-[5.5rem] sm:pt-28 lg:justify-center lg:pb-10 lg:pt-20"
          style={{ opacity: textOpacity, pointerEvents: textOpacity < 0.2 ? "none" : undefined }}
        >
          <div className="max-w-[34rem] lg:max-w-[min(34rem,42vw)]">
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(1.95rem,3.6vw+0.9rem,4.4rem)] font-light leading-[1.04] text-navy"
            >
              <span className="eyebrow mb-4 block font-sans leading-normal lg:mb-5">Dental clinic in {city}</span>
              Your smile deserves <em className="font-normal not-italic text-teal-ink">exceptional</em> care.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.25 }}
              className="mt-4 max-w-md text-[0.98rem] leading-relaxed text-navy/70 sm:text-lg lg:mt-6"
            >
              Discover thoughtful dental care, modern technology and personalised treatment designed around your smile.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="mt-6 flex flex-wrap gap-3 lg:mt-9">
              <Link href="/appointment" className="btn btn-primary max-sm:!px-5 max-sm:!py-3">Book an appointment</Link>
              <Link href="/treatments" className="btn btn-ghost bg-white/60 backdrop-blur max-sm:!px-5 max-sm:!py-3">Explore treatments</Link>
            </motion.div>
            <motion.dl
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.6 }}
              className="mt-10 hidden max-w-md grid-cols-3 gap-6 border-t border-navy/10 pt-5 lg:grid [@media(max-height:760px)]:hidden"
            >
              {trust.map((t) => (
                <div key={t.label}>
                  <dt className="sr-only">{t.label}</dt>
                  <dd className="font-display text-2xl text-navy tabular">
                    {t.value}<span className="ml-1 text-sm text-champagne-ink">{t.suffix}</span>
                  </dd>
                  <dd className="mt-1 text-xs leading-snug text-navy/55">{t.label}</dd>
                </div>
              ))}
            </motion.dl>
          </div>
        </div>

        {/* Anatomy captions during the scroll journey */}
        {mode === "3d" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-24 z-10 lg:bottom-auto lg:left-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] lg:right-auto lg:top-1/2 lg:w-[min(24rem,26vw)] lg:-translate-y-1/2">
            {STAGES.map((s, i) => (
              <div
                key={s.n}
                aria-hidden={stage !== i}
                className={`container-x absolute inset-x-0 bottom-0 transition-all duration-700 lg:bottom-auto lg:top-0 lg:-translate-y-1/2 lg:px-0 ${stage === i ? "opacity-100" : "translate-y-6 opacity-0"}`}
              >
                <div className="rounded-3xl bg-white/80 p-5 shadow-[var(--shadow-soft)] backdrop-blur-md lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none">
                  <p className="eyebrow">{s.n} — Inside your tooth</p>
                  <h2 className="mt-2 font-display text-xl font-light text-navy lg:mt-3 lg:text-[2.1rem] lg:leading-tight">{s.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-navy/70 lg:mt-3 lg:text-base">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Scroll indicator */}
        <div aria-hidden className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 transition-opacity duration-500 lg:block" style={{ opacity: p > 0.05 ? 0 : 1 }}>
          <div className="flex flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-navy/50">
            Scroll
            <span className="relative h-10 w-px overflow-hidden bg-navy/15">
              <span className="absolute inset-x-0 top-0 h-4 animate-[scrollcue_1.8s_ease-in-out_infinite] bg-navy/60" />
            </span>
          </div>
        </div>
      </div>
      <style>{`@keyframes scrollcue{0%{transform:translateY(-100%)}100%{transform:translateY(250%)}}`}</style>
    </section>
  );
}
