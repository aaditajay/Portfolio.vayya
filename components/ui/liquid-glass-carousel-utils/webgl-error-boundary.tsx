"use client";

import { Component, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Catches render errors from WebGL children and shows a fallback instead. */
export class WebGLErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function WebGLFallback({
  className,
  message,
  items,
}: {
  className?: string;
  message: string;
  items?: Array<{ src: string; title: string }>;
}) {
  if (items && items.length > 0) {
    return (
      <div className={cn("lgc-fallback lgc-fallback--cards", className)} role="region" aria-label="Events gallery">
        <div className="lgc-fallback__rail">
          {items.map((item, idx) => (
            <figure key={`${item.title}-${idx}`} className="lgc-fallback__card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt={item.title} loading="lazy" />
              <figcaption>
                <span>{String(idx + 1).padStart(2, "0")}</span>
                <strong>{item.title}</strong>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className={cn("lgc-fallback", className)} role="note">
      <p>{message}</p>
    </div>
  );
}
