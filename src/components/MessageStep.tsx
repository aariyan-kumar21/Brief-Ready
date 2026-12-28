"use client";

import { useState } from "react";
import { MAX_TEXT, type Review } from "@/lib/types";
import { post, START, type StepProps } from "./state";
import { ErrorNote } from "./ui";

const EXAMPLE = "Build a website where customers can order food.";

export function MessageStep({ state, update }: StepProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const length = state.message.trim().length;
  const problem = length < 10 ? "Write at least 10 characters." : length > MAX_TEXT ? `Remove ${length - MAX_TEXT} characters.` : "";

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (problem) return setError(problem);
    if (state.review && state.review.message === state.message.trim() && state.review.mode === (state.basic ? "basic" : "ai"))
      return update({ step: 1 });
    setBusy(true);
    setError("");
    try {
      const review = await post<Review>("/api/review", { message: state.message, basic: state.basic });
      update({ ...START, message: state.message, basic: state.basic, review, step: 1 });
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <label htmlFor="message">Client&apos;s message</label>
      <textarea id="message" rows={8} value={state.message} disabled={busy} aria-describedby="count" onChange={(e) => update({ message: e.target.value })} />
      <div className="row">
        <button type="button" className="link" disabled={busy} onClick={() => update({ message: EXAMPLE })}>
          Try an example
        </button>
        <span id="count" className="muted">
          {length} of {MAX_TEXT} characters
        </span>
      </div>

      <fieldset disabled={busy}>
        <legend>How should we check it?</legend>
        <label className="choice">
          <input type="radio" name="mode" checked={!state.basic} onChange={() => update({ basic: false })} />
          <span>
            <strong>AI review</strong> finds more detail. Your text is sent to Google, which may use it to improve its products.
          </span>
        </label>
        <label className="choice">
          <input type="radio" name="mode" checked={state.basic} onChange={() => update({ basic: true })} />
          <span>
            <strong>Basic check</strong> uses simple rules. Nothing is sent to an AI.
          </span>
        </label>
      </fieldset>
      <p className="muted">Please remove names, passwords and private details. Emails and phone numbers are hidden from the AI.</p>

      <ErrorNote text={error} />
      <div className="actions">
        <button className="primary" disabled={busy}>
          {busy ? "Reading the message…" : "Review message"}
        </button>
      </div>
    </form>
  );
}
