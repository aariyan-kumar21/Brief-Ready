"use client";

import { useState } from "react";
import { pickQuestions } from "@/lib/review";
import { TOPICS, type Point } from "@/lib/types";
import type { StepProps } from "./state";
import { Badge } from "./ui";

/** The client's message with each quote marked. When quotes overlap, the selected or shortest one is shown. */
function Marked({ message, points, active }: { message: string; points: Point[]; active: string }) {
  const placed: (Point & { start: number; quote: string })[] = [];
  const quoted = points.filter((p): p is (typeof placed)[number] => p.quote !== undefined);
  for (const p of quoted.sort((a, b) => Number(b.id === active) - Number(a.id === active) || a.quote.length - b.quote.length))
    if (!placed.some((o) => p.start < o.start + o.quote.length && o.start < p.start + p.quote.length)) placed.push(p);
  let at = 0;
  const parts = placed
    .sort((a, b) => a.start - b.start)
    .map((p) => {
      const before = message.slice(at, p.start);
      at = p.start + p.quote.length;
      return (
        <span key={p.id}>
          {before}
          <mark className={`${p.status} ${p.id === active ? "active" : ""}`}>{p.quote}</mark>
        </span>
      );
    });
  return (
    <blockquote>
      {parts}
      {message.slice(at)}
    </blockquote>
  );
}

export function ReviewStep({ state, update }: StepProps) {
  const [active, setActive] = useState("");
  const { message, points, notice, mode } = state.review!;
  const change = (next: Point[]) => update({ review: { ...state.review!, points: next } });
  const count = (status: Point["status"]) => points.filter((p) => p.status === status).length;

  const next = () => {
    const questions = pickQuestions(points);
    const same = questions.map((q) => q.id).join() === state.questions.map((q) => q.id).join();
    update(same ? { step: 2 } : { step: 2, questions, locked: false, answers: [], compareMode: null });
  };

  return (
    <>
      {notice && <p className="note">{notice}</p>}
      <p>
        <strong>{count("confirmed")}</strong> confirmed, <strong>{count("unclear")}</strong> unclear, <strong>{count("missing")}</strong> missing.{" "}
        <span className="muted">{mode === "ai" ? "Suggested by AI, with quotes checked by code. Please check the labels." : "Found by simple rules. Please check the labels."}</span>
      </p>
      {!count("confirmed") && <p className="note">Nothing is clear enough to confirm yet. Your questions come next.</p>}
      <div className="columns">
        <section aria-labelledby="original">
          <h3 id="original">Client&apos;s message</h3>
          <Marked message={message} points={points} active={active} />
        </section>
        <section aria-labelledby="found">
          <h3 id="found">What we found</h3>
          <ul className="cards">
            {points.map((p) => (
              <li key={p.id} className={p.id === active ? "active" : ""}>
                <div className="row">
                  <span className="muted">{TOPICS[p.topic].label}</span>
                  <Badge kind={p.status} />
                </div>
                {p.status === "missing" ? <p>The client did not mention this.</p> : <p className="big">{p.text}</p>}
                {p.quote && (
                  <button type="button" className="link" aria-pressed={p.id === active} onClick={() => setActive(p.id === active ? "" : p.id)}>
                    Client wrote: &quot;{p.quote}&quot;
                  </button>
                )}
                {p.reason && p.status === "unclear" && <p className="muted">{p.reason}</p>}
                <div className="row">
                  {p.quote ? (
                    <label className="inline">
                      Label
                      <select
                        value={p.status}
                        onChange={(e) => change(points.map((o) => (o.id === p.id ? { ...o, status: e.target.value as Point["status"], edited: true } : o)))}
                      >
                        <option value="confirmed">Confirmed</option>
                        <option value="unclear">Unclear</option>
                      </select>
                    </label>
                  ) : (
                    <span />
                  )}
                  <button type="button" className="link" aria-label={`Remove ${TOPICS[p.topic].label}: ${p.text}`} onClick={() => change(points.filter((o) => o.id !== p.id))}>
                    Remove
                  </button>
                </div>
                {p.edited && <p className="muted">Label changed by you</p>}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="actions">
        <button type="button" className="primary" onClick={next}>
          Check my guesses
        </button>
      </div>
    </>
  );
}
