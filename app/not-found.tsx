import { ArrowLink } from "@/components/bits";

export default function NotFound() {
  return (
    <section className="page-header page-header--paper notfound">
      <div className="wrap">
        <p className="label">REC-404 — Missing record</p>
        <h1 className="page-header__title">This page isn&rsquo;t in the archive.</h1>
        <ArrowLink href="/">Back to the beginning</ArrowLink>
      </div>
    </section>
  );
}
