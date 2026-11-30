import type { ReactNode } from "react";

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="adm-header">
      <div>
        <p className="adm-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p className="adm-muted" style={{ marginTop: "0.45rem" }}>{description}</p>}
      </div>
      {actions && <div className="adm-row">{actions}</div>}
    </header>
  );
}

export function StatTile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="adm-stat">
      <span className="adm-stat__label">{label}</span>
      <span className="adm-stat__value">{value}</span>
      {hint && <span className="adm-stat__hint">{hint}</span>}
    </div>
  );
}

export function StatusPill({
  tone = "sage",
  children,
  className = "",
}: {
  tone?: "sage" | "warn" | "accent" | "muted";
  children: ReactNode;
  className?: string;
}) {
  const mod = tone === "sage" ? "" : `adm-pill--${tone}`;
  return <span className={`adm-pill ${mod} ${className}`.trim()}>{children}</span>;
}
