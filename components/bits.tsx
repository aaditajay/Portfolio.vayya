import Link from "next/link";
import type { ReactNode } from "react";

/** Alt text that says so when the image is still a placeholder. */
export function altFor(src: string | null | undefined, real: string) {
  return src?.includes("placeholder") ? `Placeholder image: ${real.split(" · ")[0]}` : real;
}

/** Small brick-red annotation for information that still has to be confirmed. */
export function Pending({ children = "To confirm" }: { children?: ReactNode }) {
  return (
    <span className="pending" title="Placeholder, to be confirmed before publishing">
      {children}
    </span>
  );
}

/** Text value or a Pending tag when the value is unknown. */
export function Fact({ value, missing = "To confirm" }: { value: string | null | undefined; missing?: string }) {
  return value ? <>{value}</> : <Pending>{missing}</Pending>;
}

export function Stamp({ status, label }: { status: "current" | "archived" | "ongoing"; label?: string }) {
  return <span className={`stamp stamp--${status}`}>{label || status}</span>;
}

export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`label ${className}`}>{children}</p>;
}

export function ArrowLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const external = /^https?:|^mailto:/.test(href);
  const inner = (
    <>
      <span>{children}</span>
      <span className="arrow-link__arrow" aria-hidden="true">
        {external ? "↗" : "→"}
      </span>
    </>
  );
  if (external) {
    return (
      <a href={href} className={`arrow-link ${className}`} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={`arrow-link ${className}`}>
      {inner}
    </Link>
  );
}

/**
 * A designed stand-in for a photograph or screenshot that doesn't exist yet.
 * Clearly labelled so it never passes for real material.
 */
export function Placeholder({
  title,
  mark,
  kind = "Photograph",
  tone = "forest",
  ratio = "4 / 3",
}: {
  title: string;
  mark: string;
  kind?: "Photograph" | "Screenshot" | "Portrait";
  tone?: "forest" | "olive" | "charcoal" | "brick" | "paper";
  ratio?: string;
}) {
  return (
    <div className={`ph ph--${tone}`} style={{ aspectRatio: ratio }} role="img" aria-label={`${kind} of ${title}, to be added`}>
      <span className="ph__mark" aria-hidden="true">
        {mark}
      </span>
      <span className="ph__corner ph__corner--tl" aria-hidden="true" />
      <span className="ph__corner ph__corner--br" aria-hidden="true" />
      <span className="ph__label" aria-hidden="true">
        {kind} to come: {title}
      </span>
    </div>
  );
}
