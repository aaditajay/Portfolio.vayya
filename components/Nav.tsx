"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { NavItem } from "@/lib/cms/types";

/**
 * Over the home hero the nav is transparent with light text; once the hero
 * scrolls away (and on every other page) it becomes a solid paper bar.
 */
export default function Nav({
  nav,
  logoUrl = "/icons/Icon.svg",
  brandName = "Aadit Ajay",
  footNote = "Kerala, India · aaditajay@gmail.com",
  menuLabel = "Menu",
  closeLabel = "Close",
  skipLabel = "Skip to content",
}: {
  nav: NavItem[];
  logoUrl?: string;
  brandName?: string;
  footNote?: string;
  menuLabel?: string;
  closeLabel?: string;
  skipLabel?: string;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [overHero, setOverHero] = useState(isHome);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isHome) {
      setOverHero(false);
      return;
    }
    const hero = document.getElementById("hero");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setOverHero(e.isIntersecting), {
      rootMargin: "-64px 0px 0px 0px",
    });
    io.observe(hero);
    return () => io.disconnect();
  }, [isHome]);

  useEffect(() => setOpen(false), [pathname]);
  // Tells the fail-safe in layout.tsx that the app started, so fade-ins stay on.
  useEffect(() => document.documentElement.setAttribute("data-ready", ""), []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={`nav ${overHero && !open ? "nav--hero" : "nav--solid"} ${open ? "nav--open" : ""}`}>
      <a href="#main" className="skip-link">
        {skipLabel}
      </a>
      <div className="nav__bar">
        <Link href="/" className="nav__brand" aria-label={`${brandName} · home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={encodeURI(logoUrl)} alt="" width={56} height={32} className="nav__logo" />
        </Link>

        <nav aria-label="Primary" className="nav__links">
          <ul>
            {nav.slice(1).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`nav__link ${isActive(item.href) ? "is-active" : ""}`}
                  aria-current={isActive(item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="nav__toggle-label">{open ? closeLabel : menuLabel}</span>
          <span className="nav__toggle-icon" aria-hidden="true" />
        </button>
      </div>

      <div id="mobile-menu" ref={menuRef} className="menu" hidden={!open}>
        <nav aria-label="Mobile">
          <ol>
            {nav.map((item, i) => (
              <li key={item.href} style={{ ["--i" as string]: i }}>
                <Link
                  href={item.href}
                  className={isActive(item.href) ? "is-active" : ""}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span className="menu__num">0{i + 1}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <p className="menu__foot">{footNote}</p>
      </div>
    </header>
  );
}
