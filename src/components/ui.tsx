"use client";

import { useState } from "react";

const BADGES = {
  confirmed: ["✓", "Confirmed"],
  unclear: ["?", "Unclear"],
  missing: ["○", "Missing"],
  answered: ["✓", "Answered"],
  to_be_confirmed: ["○", "Needs answer"],
  proposed: ["✎", "Proposed"],
  match: ["✓", "Match"],
  different: ["✕", "Different"],
  not_answered: ["○", "Not answered"],
  needs_review: ["?", "Needs review"],
} as const;

export function Badge({ kind }: { kind: keyof typeof BADGES }) {
  const [icon, label] = BADGES[kind];
  return (
    <span className={`badge ${kind}`}>
      <span aria-hidden="true">{icon}</span> {label}
    </span>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [result, setResult] = useState<"" | "copied" | "failed">("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
      setTimeout(() => setResult(""), 2000);
    } catch {
      setResult("failed");
    }
  };
  return (
    <div className="copy">
      <button type="button" onClick={copy}>
        <span aria-live="polite">{result === "copied" ? "Copied" : label}</span>
      </button>
      {result === "failed" && (
        <label>
          Copying was blocked. Select this text and copy it:
          <textarea readOnly rows={6} value={text} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </div>
  );
}

export function ErrorNote({ text }: { text: string }) {
  return <div role="alert">{text && <p className="note error">{text}</p>}</div>;
}
