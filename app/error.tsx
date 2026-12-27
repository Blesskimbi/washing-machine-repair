"use client";
import { useEffect } from "react";

/** Shows what actually went wrong instead of a blank "page could not
 *  load" - useful on a phone, where there is no console to open. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main style={{ padding: "24px 4px", display: "grid", gap: 12 }}>
      <h1 style={{ fontSize: 17, fontWeight: 700 }}>Something broke</h1>

      <pre
        style={{
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          direction: "ltr",
          textAlign: "start",
          fontSize: 12,
          lineHeight: 1.6,
          padding: 14,
          borderRadius: 14,
          background: "var(--color-bg-surface)",
          color: "var(--color-text-primary)",
        }}
      >
        {error.name}: {error.message}
        {error.digest ? `\n\ndigest: ${error.digest}` : ""}
        {error.stack ? `\n\n${error.stack}` : ""}
      </pre>

      <div className="actions pair">
        <button className="ghost" onClick={() => location.reload()}>
          Reload
        </button>
        <button className="primary" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
