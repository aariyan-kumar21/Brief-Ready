"use client";

import { useState } from "react";
import type { Item, Role } from "@/lib/types";

const BADGES = {
  confirmed: "Confirmed",
  agreed: "Client agreed",
  answered: "Client's words",
  to_be_confirmed: "Needs answer",
  proposed: "Proposed",
} as const;

export const Badge = ({ kind }: { kind: keyof typeof BADGES }) => <span className={`tag ${kind}`}>{BADGES[kind]}</span>;

const ICONS = {
  plus: "M12 5v14M5 12h14",
  send: "M12 19V5M5 12l7-7 7 7",
  close: "M6 6l12 12M18 6L6 18",
  back: "M15 5l-7 7 7 7",
  bin: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  grid: "M4 3h5a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM15 3h5a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM15 12h5a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM4 16h5a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20.5 20.5L16 16",
  leave: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  check: "M5 12.5l4.5 4.5L19 7.5",
  chat: "M4 5h16v11H10l-5 4v-4H4z",
  edit: "M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19zM14 6.5l3.5 3.5",
};

export const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

/** A new stage of the project, opened by a wavy line with its name in the middle. */
export const Stage = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="stage" data-stage aria-label={title}>
    <div className="wave">
      <span aria-hidden="true" />
      <h2>{title}</h2>
      <span aria-hidden="true" />
    </div>
    {children}
  </section>
);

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
    <>
      <button type="button" onClick={copy}>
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

/** Enter submits the form around a text box, and Shift + Enter starts a new line. */
export function submitOnEnter(e: React.KeyboardEvent<HTMLTextAreaElement>) {
  if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
  e.preventDefault();
  e.currentTarget.form?.requestSubmit();
}

export const Notes = ({ notes, role }: { notes: Item["thread"]; role: Role }) =>
  notes.length > 0 && (
    <ul>
      {notes.map((n, i) => (
        <li key={i} className={n.by}>
          <span className="who">{n.by === role ? "You" : n.by === "client" ? "Client" : "Freelancer"}</span>
          {n.text}
        </li>
      ))}
    </ul>
  );

/** Comments on one item, with a box to add another. Unsent text is kept on the item. `skip` hides comments already shown elsewhere. */
export function Thread({ item, role, label, button, skip = 0, set, onPost }: { skip?: number; item: Item; role: Role; label: string; button: string; set: (change: Partial<Item>) => void; onPost: (thread: Item["thread"]) => void }) {
  const draft = item.drafts[role];
  return (
    <div className="comments">
      <Notes notes={item.thread.slice(skip)} role={role} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) onPost([...item.thread, { by: role, text: draft.trim() }]);
        }}
      >
        <textarea rows={1} maxLength={1000} aria-label={`${label}: ${item.text || item.question}`} placeholder={label} value={draft} onChange={(e) => set({ drafts: { ...item.drafts, [role]: e.target.value } })} onKeyDown={submitOnEnter} />
        <button disabled={!draft.trim()}>{button}</button>
      </form>
    </div>
  );
}
