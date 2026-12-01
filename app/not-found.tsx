import { ArrowLink } from "@/components/bits";
import { defaultUiCopy } from "@/lib/cms/files-source";
import { getSiteContent } from "@/lib/cms/get-content";

export default async function NotFound() {
  const { site } = await getSiteContent();
  const ui = { ...defaultUiCopy, ...(site.uiCopy ?? {}) };
  return (
    <section className="page-header page-header--paper notfound">
      <div className="wrap">
        <p className="label">{ui.notFoundEyebrow}</p>
        <h1 className="page-header__title">{ui.notFoundTitle}</h1>
        <ArrowLink href="/">{ui.notFoundCta}</ArrowLink>
      </div>
    </section>
  );
}
