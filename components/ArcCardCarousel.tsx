"use client"

import * as React from "react"

/**
 * Arc Card Carousel — photo cards hung on the rim of a wheel whose hub sits
 * off the left edge, so only a gentle arc of them shows. The card on the
 * wheel's equator lies flat; every card above it tips back and every card
 * below tips forward, each one turned to face the hub.
 *
 * Page scroll drives it directly from track bounding-rect progress while
 * `.acc-stage` stays sticky below the fixed header (`offsetTop`).
 */

export type ArcCardItem = {
  src: string
  alt?: string
  /** Shown beside the flat card. Without any titles the caption is left out. */
  title?: string
  /** A small line under the title. */
  meta?: string
}

export type ArcCardCarouselProps = {
  items: ArcCardItem[]
  /** Height of the pinned stage. **Must be a definite length.** */
  height?: string
  /** Pixels from the top of the viewport where the stage pins (e.g. a fixed nav). */
  offsetTop?: number
  /** Scroll per card, as a fraction of the stage height. */
  scrollPerCard?: number
  /** Degrees of the wheel between neighbouring cards. */
  step?: number
  /** Card corner radius in px. */
  radius?: number
  /** Show the number, title and meta beside the flat card. */
  caption?: boolean
  /**
   * Scroll on forever: past the last card the wheel comes round to the first
   * again, and up past the first to the last.
   */
  loop?: boolean
  onIndexChange?: (index: number) => void
  onItemSelect?: (index: number) => void
  ariaLabel?: string
  className?: string
}

/** Card aspect ratio (width / height): 16:9 landscape. */
const CARD_RATIO = 16 / 9

// #region wheel
/** Where item `i` sits relative to the position, wrapped to [-n/2, n/2). */
export function offsetOf(i: number, pos: number, n: number): number {
  if (n <= 0) return 0
  const d = (((i - pos) % n) + n) % n
  return d >= n / 2 ? d - n : d
}

/** Cards on the rim: the list repeated to at least ten, so the wrap happens off screen. */
export function ringSize(len: number): number {
  return len > 0 ? Math.ceil(10 / len) * len : 0
}

export function wrapIndex(i: number, n: number): number {
  if (n <= 0) return 0
  return ((Math.round(i) % n) + n) % n
}

/** Narrow stages (phones, portrait tablets) put the caption under the cards. */
export function isNarrow(w: number, h: number): boolean {
  return w < 640 || w < 0.9 * h
}

/** Card size, wheel radius and hub position for a stage of w × h. */
export function geometry(w: number, h: number) {
  const narrow = isNarrow(w, h)
  if (narrow) {
    // Phones / portrait tablets: centred flat card, caption underneath.
    const cardW = Math.min(w * 0.68, h * 0.42)
    const radius = cardW * 2.37
    return { cardW, cardH: cardW / CARD_RATIO, radius, hubX: w / 2 - radius, hubY: 0.39 * h }
  }
  // Desktop: prominent enlarged card on left-mid balancing the right-side caption.
  const u = Math.min(h, w / 0.47)
  const cardW = 0.35 * u
  return { cardW, cardH: cardW / CARD_RATIO, radius: 0.72 * u, hubX: 0.27 * u - 0.72 * u, hubY: 0.475 * h }
}

/**
 * Centre and turn (degrees) of a card `d` steps after the flat one. Later
 * cards wait above, so scrolling on rolls the wheel down as in the reference.
 */
export function place(d: number, stepDeg: number, g: { radius: number; hubX: number; hubY: number }) {
  const deg = -d * stepDeg
  const a = (deg * Math.PI) / 180
  return { x: g.hubX + g.radius * Math.cos(a), y: g.hubY + g.radius * Math.sin(a), rot: deg }
}

/**
 * Card steps along the section. Looping, the section runs one step past the
 * last card, back round to the first.
 */
export function spans(count: number, loop: boolean): number {
  return Math.max(0, loop ? count : count - 1)
}

/** The wheel's position for a scroll progress (0-1) after `laps` trips through the section. */
export function positionAt(progress: number, laps: number, steps: number): number {
  return (progress + laps) * steps
}

/** Scroll offset inside the section that brings card `i` flat. */
export function scrollFor(i: number, steps: number, start: number, end: number): number {
  return steps > 0 ? start + (i / steps) * (end - start) : start
}
// #endregion

export default function ArcCardCarousel({
  items,
  height = "100svh",
  offsetTop = 0,
  scrollPerCard = 0.6,
  step = 14,
  radius = 10,
  caption = true,
  loop = true,
  onIndexChange,
  onItemSelect,
  ariaLabel = "Photo carousel",
  className = "",
}: ArcCardCarouselProps) {
  const count = items.length
  const n = ringSize(count)
  const cards = React.useMemo(() => Array.from({ length: n }, (_, i) => items[i % count]), [items, n, count])
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const capRef = React.useRef<HTMLDivElement | null>(null)
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const pos = React.useRef({ v: 0 })
  const geo = React.useRef(geometry(1200, 720))
  const narrowRef = React.useRef(false)
  const [index, setIndex] = React.useState(0)
  const [narrow, setNarrow] = React.useState(false)
  const [reduced, setReduced] = React.useState(false)
  const onIndexRef = React.useRef(onIndexChange)
  const onSelectRef = React.useRef(onItemSelect)
  onIndexRef.current = onIndexChange
  onSelectRef.current = onItemSelect
  const showCaption = caption && items.some((it) => it.title)

  const placeCaption = React.useCallback(() => {
    const cap = capRef.current
    const el = stageRef.current
    if (!cap || !el) return
    const g = geo.current
    const w = el.clientWidth || window.innerWidth
    const maxScale = narrowRef.current ? 1.22 : 1.56
    const cardRight = g.hubX + g.radius + (g.cardW * maxScale) / 2
    const minLeft = cardRight + Math.max(40, w * 0.05)
    // Pull text rightwards across wide screens so it fills the right side instead of hugging the card
    const targetLeft = Math.max(minLeft, w * 0.56)
    cap.style.top = g.hubY + "px"
    cap.style.left = targetLeft + "px"
  }, [])

  const prevZ = React.useRef<string[]>([])
  const prevActive = React.useRef<boolean[]>([])
  const metrics = React.useRef({ start: 0, end: 0, travel: 1 })

  const measureBounds = React.useCallback(() => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return
    const rect = track.getBoundingClientRect()
    const travel = Math.max(1, track.offsetHeight - stage.offsetHeight)
    const start = window.scrollY + rect.top - offsetTop
    metrics.current = { start, end: start + travel, travel }
  }, [offsetTop])

  const render = React.useCallback(() => {
    const g = geo.current
    const p = pos.current.v
    const boostMax = narrowRef.current ? 0.22 : 0.56
    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i]
      if (!el) continue
      const d = offsetOf(i, p, n)
      const c = place(d, step, g)
      const focusBoost = Math.exp(-(d * d) / 0.42)
      const scale = 1 + boostMax * focusBoost
      el.style.transform =
        "translate3d(" +
        (c.x - g.cardW / 2).toFixed(2) +
        "px," +
        (c.y - g.cardH / 2).toFixed(2) +
        "px,0) rotate(" +
        c.rot.toFixed(3) +
        "deg) scale(" +
        scale.toFixed(4) +
        ")"
      const isAct = Math.abs(d) < 0.45
      const z = isAct ? String(n * 15) : String(Math.round((n - d) * 10))
      if (prevZ.current[i] !== z) {
        prevZ.current[i] = z
        el.style.zIndex = z
      }
      if (prevActive.current[i] !== isAct) {
        prevActive.current[i] = isAct
        el.classList.toggle("is-active", isAct)
      }
    }
    const now = wrapIndex(p, count)
    setIndex((prev) => (prev === now ? prev : now))
  }, [n, count, step])

  React.useEffect(() => {
    onIndexRef.current?.(index)
  }, [index])

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => setReduced(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  React.useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const syncSize = () => {
      const w = el.clientWidth || window.innerWidth
      const h = el.clientHeight || Math.max(320, window.innerHeight - offsetTop)
      if (!w || !h) return
      const isNar = isNarrow(w, h)
      narrowRef.current = isNar
      const g = geometry(w, h)
      geo.current = g
      for (const c of cardRefs.current) {
        if (!c) continue
        c.style.width = g.cardW + "px"
        c.style.height = g.cardH + "px"
      }
      measureBounds()
      placeCaption()
      setNarrow(isNar)
      render()
    }
    syncSize()
    const ro = new ResizeObserver(syncSize)
    ro.observe(el)
    const bodyRo = new ResizeObserver(measureBounds)
    bodyRo.observe(document.body)
    window.addEventListener("resize", syncSize, { passive: true })
    window.addEventListener("load", measureBounds, { passive: true })
    return () => {
      ro.disconnect()
      bodyRo.disconnect()
      window.removeEventListener("resize", syncSize)
      window.removeEventListener("load", measureBounds)
    }
  }, [render, placeCaption, measureBounds, offsetTop])

  React.useLayoutEffect(placeCaption, [showCaption, placeCaption])

  const steps = spans(count, loop)
  const boundsOf = React.useCallback(() => {
    measureBounds()
    const { start, end, travel } = metrics.current
    const progress = Math.max(0, Math.min(1, (window.scrollY - start) / travel))
    return { start, end, progress }
  }, [measureBounds])

  React.useEffect(() => {
    const track = trackRef.current
    if (!track || count < 2) return
    let laps = 0
    let target = 0
    let raf = 0
    let lastTime = 0

    const readProgress = () => {
      const { start, travel } = metrics.current
      return Math.max(0, Math.min(1, (window.scrollY - start) / travel))
    }

    const tick = (now: number) => {
      const dt = lastTime ? Math.min(48, Math.max(1, now - lastTime)) : 16
      lastTime = now
      const p = pos.current.v
      const diff = target - p
      if (reduced || Math.abs(diff) < 1e-4) {
        pos.current.v = target
        render()
        raf = 0
        lastTime = 0
        return
      }
      pos.current.v = p + diff * (1 - Math.exp(-dt / 55))
      render()
      raf = requestAnimationFrame(tick)
    }

    const kick = () => {
      if (!raf) {
        lastTime = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }

    const syncTarget = () => {
      const progress = readProgress()
      if (loop && progress >= 1) {
        laps += 1
        window.scrollTo({ top: metrics.current.start + 1 })
        return
      }
      const nextTarget = positionAt(progress, laps, steps)
      if (Math.abs(nextTarget - target) >= 1e-5 || Math.abs(nextTarget - pos.current.v) >= 1e-4) {
        target = nextTarget
        kick()
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (!loop || e.deltaY >= 0) return
      const { start, end } = metrics.current
      const progress = readProgress()
      if (progress > 0.01) return
      if (window.scrollY <= start + 2) {
        laps -= 1
        window.scrollTo({ top: end - 1 })
      }
    }

    measureBounds()
    target = positionAt(readProgress(), laps, steps)
    pos.current.v = target
    render()
    window.addEventListener("scroll", syncTarget, { passive: true })
    window.addEventListener("wheel", onWheel, { passive: true })

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener("scroll", syncTarget)
      window.removeEventListener("wheel", onWheel)
    }
  }, [count, steps, loop, reduced, render, measureBounds])

  React.useEffect(() => {
    const cap = capRef.current
    if (!cap || reduced || typeof cap.animate !== "function") return
    const items = cap.querySelectorAll<HTMLElement>(".acc-num, .acc-title, .acc-meta")
    const anims: Animation[] = []
    items.forEach((node, idx) => {
      anims.push(
        node.animate(
          [
            { opacity: 0, transform: "translateY(12px)" },
            { opacity: 1, transform: "translateY(0px)" },
          ],
          { duration: 420, delay: idx * 45, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
        ),
      )
    })
    return () => anims.forEach((a) => a.cancel())
  }, [index, reduced])

  const bringFlat = (i: number) => {
    const { start, end } = boundsOf()
    window.scrollTo({ top: scrollFor(i % count, steps, start, end), behavior: reduced ? "auto" : "smooth" })
  }

  const handleCardActivate = (i: number) => {
    const dist = Math.abs(offsetOf(i, pos.current.v, n))
    if (dist < 0.45 && onSelectRef.current) {
      onSelectRef.current(i % count)
      return
    }
    bringFlat(i)
  }

  const current = items[index]
  const heightExpr = height.trim().startsWith("calc(") && height.trim().endsWith(")")
    ? "(" + height.trim().slice(5, -1) + ")"
    : height
  return (
    <div
      ref={trackRef}
      className={"acc-track " + className}
      style={{ height: "calc(" + heightExpr + " * " + (1 + steps * scrollPerCard) + ")" }}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      <div ref={stageRef} className="acc-stage" style={{ height, top: offsetTop }}>
        {cards.map((it, i) => (
          <div
            key={i}
            ref={(el) => {
              cardRefs.current[i] = el
            }}
            className="acc-card"
            style={{ borderRadius: radius }}
            role="button"
            tabIndex={i < count ? 0 : -1}
            aria-roledescription="slide"
            aria-label={(it.title ?? it.alt ?? "Card") + ", " + ((i % count) + 1) + " of " + count}
            onClick={() => handleCardActivate(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                handleCardActivate(i)
              }
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={encodeURI(it.src)}
              alt={it.alt ?? ""}
              draggable={false}
              decoding="async"
              loading={i < count ? "eager" : "lazy"}
              fetchPriority="low"
            />
          </div>
        ))}
        {showCaption && current && (
          <div ref={capRef} className="acc-cap" data-narrow={narrow ? "" : undefined} style={{ zIndex: n * 20 }}>
            <p className="acc-num">
              {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </p>
            {current.title && <h3 className="acc-title">{current.title}</h3>}
            {current.meta && <p className="acc-meta">{current.meta}</p>}
          </div>
        )}
        <p className="acc-sr" aria-live="polite">
          {count ? "Card " + (index + 1) + " of " + count + (current?.title ? ": " + current.title : "") : ""}
        </p>
      </div>
    </div>
  )
}
