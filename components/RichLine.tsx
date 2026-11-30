import { Fragment } from "react";

/**
 * Renders lightweight editorial *emphasis* spans into <em>...</em> without
 * allowing raw HTML injection.
 */
export default function RichLine({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
          <em key={idx}>{part.slice(1, -1)}</em>
        ) : (
          <Fragment key={idx}>{part}</Fragment>
        ),
      )}
    </>
  );
}
