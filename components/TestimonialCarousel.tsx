"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { PLACEHOLDER } from "@/content/site";
import { testimonials } from "@/content/testimonials";

export type Quote = { quote: string; name: string; role: string; org: string; photo?: string };

/** Default quotes backed by content/testimonials.ts (with placeholder fallback). */
export const placeholderQuotes: Quote[] = testimonials.length
  ? testimonials.map((t) => ({
      quote: t.quote,
      name: t.name,
      role: t.designation,
      org: t.organisation,
      photo: t.photo ?? PLACEHOLDER,
    }))
  : [
      {
        quote: "Aadit brings rare clarity to fast-moving projects and keeps cross-functional teams aligned.",
        name: "Placeholder Name",
        role: "Programme Lead",
        org: "Community Partner",
        photo: PLACEHOLDER,
      },
    ];

const INTERVAL = 6000;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Light testimonial rotator: big faint index number, quote, person, progress
 * bars, counter and prev/next. Auto-advances; pauses on hover/focus and for
 * reduced-motion users.
 */
export default function TestimonialCarousel({ quotes = placeholderQuotes }: { quotes?: Quote[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [tick, setTick] = useState(0); // restarts the progress bar
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const n = quotes.length;

  const go = useCallback((next: number) => {
    setI(((next % n) + n) % n);
    setTick((t) => t + 1);
  }, [n]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
  }, []);

  // Only rotate while on screen, so visitors start at 01.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || reduced || !inView || n < 2) return;
    timer.current = setTimeout(() => go(i + 1), INTERVAL);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [i, paused, reduced, inView, n, go, tick]);

  const q = quotes[i];
  return (
    <div
      ref={root}
      className={`tq ${paused || !inView ? "is-paused" : ""}`}
      role="region"
      aria-roledescription="carousel"
      aria-label="Testimonials"
    >
      <div className="tq__stage">
        <p className="tq__num" aria-hidden="true" key={"n" + i}>
          {pad(i + 1)}
        </p>
        <figure
          className="tq__body"
          key={"q" + i}
          aria-live="polite"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <blockquote>
            <p className="tq__quote">{q.quote}</p>
          </blockquote>
          <figcaption className="tq__who">
            <Image className="tq__avatar" src={q.photo ?? PLACEHOLDER} alt="" width={48} height={48} />
            <span>
              <strong>{q.name}</strong>
              <span className="tq__role">
                {q.role} <i>/</i> {q.org}
              </span>
            </span>
          </figcaption>
        </figure>
      </div>

      {n > 1 && (
        <div className="tq__bar">
          <div className="tq__progress" aria-hidden="true">
            {quotes.map((_, k) => (
              <span key={k} className={k === i ? "is-on" : k < i ? "is-done" : ""}>
                {k === i && <b key={tick} style={{ animationDuration: `${INTERVAL}ms` }} />}
              </span>
            ))}
          </div>
          <p className="tq__count">
            {pad(i + 1)} / {pad(n)}
          </p>
          <div className="tq__nav">
            <button type="button" onClick={() => go(i - 1)} aria-label="Previous testimonial">
              ‹
            </button>
            <button type="button" onClick={() => go(i + 1)} aria-label="Next testimonial">
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
