"use client";

import { useState } from "react";

const BADGES = {
  confirmed: "Confirmed",
  answered: "Answered",
  to_be_confirmed: "Needs answer",
  proposed: "Proposed",
  match: "Match",
  different: "Different",
  not_answered: "Not answered",
  needs_review: "Your call",
} as const;

export const Badge = ({ kind }: { kind: keyof typeof BADGES }) => <span className={`badge ${kind}`}>{BADGES[kind]}</span>;

const ICONS = {
  plus: "M12 5v14M5 12h14",
  send: "M12 19V5M5 12l7-7 7 7",
  close: "M6 6l12 12M18 6L6 18",
  back: "M15 5l-7 7 7 7",
  bin: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  brief: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
  home: "M4 11l8-7 8 7v9H4z",
};

export const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

export function CopyButton({ text, label, primary }: { text: string; label: string; primary?: boolean }) {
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
    <>
      <button type="button" className={primary ? "primary" : ""} onClick={copy}>
        <span aria-live="polite">{result === "copied" ? "Copied" : label}</span>
      </button>
      {result === "failed" && (
        <label className="wide">
          Copying was blocked. Select this text and copy it:
          <textarea readOnly rows={6} value={text} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </>
  );
}
