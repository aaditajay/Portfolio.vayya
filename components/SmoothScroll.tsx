"use client";

import { useEffect } from "react";

function canAncestorScroll(target: EventTarget | null, deltaY: number): boolean {
  let el = target instanceof Element ? target : null;
  while (el && el !== document.documentElement && el !== document.body) {
    const style = window.getComputedStyle(el);
    const oy = style.overflowY;
    if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) {
      if (deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
      if (deltaY < 0 && el.scrollTop > 1) return true;
    }
    el = el.parentElement;
  }
  return false;
}

/**
 * Inertial wheel smoothing synced cleanly with native scrollbars, touch gestures,
 * reduced-motion preferences, modal scroll locks, and horizontal carousels.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    let currentY = window.scrollY;
    let targetY = currentY;
    let expectingY = currentY;
    let raf = 0;
    let lastTime = 0;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const stop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      lastTime = 0;
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min(48, Math.max(1, now - lastTime)) : 16;
      lastTime = now;

      const max = maxScroll();
      targetY = Math.max(0, Math.min(max, targetY));

      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.4) {
        currentY = targetY;
        expectingY = currentY;
        window.scrollTo(0, currentY);
        stop();
        return;
      }

      currentY += diff * (1 - Math.exp(-dt * 0.014));
      expectingY = currentY;
      window.scrollTo(0, currentY);

      raf = requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      if (mq.matches || e.defaultPrevented || e.ctrlKey || e.metaKey) return;
      if (document.body.style.overflow === "hidden") return;
      if (document.querySelector("[aria-modal='true']")) return;

      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest(".lgc") && (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey)) {
        return;
      }
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;

      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 18;
      else if (e.deltaMode === 2) dy *= window.innerHeight * 0.85;
      if (dy === 0) return;

      if (canAncestorScroll(e.target, dy)) return;

      e.preventDefault();
      if (!raf) {
        currentY = window.scrollY;
        targetY = currentY;
        expectingY = currentY;
      }
      targetY = Math.max(0, Math.min(maxScroll(), targetY + dy));
      if (!raf) {
        lastTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      // Browsers dispatch 'scroll' asynchronously after window.scrollTo; only abort if
      // scrollY diverged significantly from what SmoothScroll itself requested.
      if (raf && Math.abs(window.scrollY - expectingY) <= 6) return;
      currentY = window.scrollY;
      targetY = currentY;
      expectingY = currentY;
      stop();
    };

    const onResize = () => {
      const max = maxScroll();
      currentY = Math.min(window.scrollY, max);
      targetY = Math.min(targetY, max);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("hashchange", onScroll, { passive: true });

    return () => {
      stop();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", onScroll);
    };
  }, []);

  return null;
}
