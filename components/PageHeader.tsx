import type { ReactNode } from "react";
import Reveal from "./Reveal";

export default function PageHeader({
  eyebrow,
  title,
  lede,
  tone = "light",
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  tone?: "light" | "paper" | "dark";
}) {
  return (
    <header className={`page-header page-header--${tone}`}>
      <div className="wrap">
        <Reveal>
          <p className="label">{eyebrow}</p>
          <h1 className="page-header__title">{title}</h1>
          {lede && <p className="page-header__lede">{lede}</p>}
        </Reveal>
      </div>
    </header>
  );
}
