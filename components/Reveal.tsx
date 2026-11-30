"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

/**
 * Fades/slides content in when it scrolls into view. Content is fully visible
 * without JS and with prefers-reduced-motion (handled in CSS).
 */
export default function Reveal({
  children,
  as: Tag = "div",
  className = "",
  delay = 0,
  ...rest
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reveal = () => {
      el.classList.add("is-in");
    };

    const inOrAboveViewport = () => {
      const rect = el.getBoundingClientRect();
      return rect.top < window.innerHeight * 1.02;
    };

    if (inOrAboveViewport()) {
      reveal();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          reveal();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px 40px 0px", threshold: 0 }
    );
    io.observe(el);

    const onScroll = () => {
      if (inOrAboveViewport()) {
        reveal();
        io.disconnect();
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <Tag ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined} {...rest}>
      {children}
    </Tag>
  );
}
