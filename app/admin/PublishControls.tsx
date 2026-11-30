"use client";

import { useActionState } from "react";
import { publishAction, restoreAction, type ActionResult } from "./actions";

export function PublishForm() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(publishAction, null);
  return (
    <form action={action} className="adm-row adm-publish">
      <input name="note" placeholder="Release note (optional)" maxLength={200} aria-label="Release note" />
      <button className="adm-btn" type="submit" disabled={pending}>
        {pending ? "Publishing…" : "Publish"}
      </button>
      {state && (
        <p className={state.ok ? "adm-ok" : "adm-error"} role="status">
          {state.message}
        </p>
      )}
    </form>
  );
}

export function RestoreButton({ version }: { version: number }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(restoreAction, null);
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Make v${version} live again? It will be published as a new release.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="version" value={version} />
      <button className="adm-btn adm-btn--ghost" type="submit" disabled={pending}>
        {pending ? "Restoring…" : state?.ok ? "Restored" : "Restore"}
      </button>
      {state && !state.ok && <span className="adm-error">{state.message}</span>}
    </form>
  );
}
