"use client";

import { useState } from "react";
import type { Guess } from "@/lib/types";
import type { StepProps } from "./state";
import { CopyButton, ErrorNote } from "./ui";

export function GuessStep({ state, update }: StepProps) {
  const [error, setError] = useState("");
  const { questions, guesses, locked } = state;
  const guess = (id: string): Guess => guesses[id] ?? { text: "", hours: "" };
  const set = (id: string, change: Partial<Guess>) => update({ guesses: { ...guesses, [id]: { ...guess(id), ...change } } });

  if (!questions.length)
    return (
      <>
        <p>Everything is confirmed, so there is nothing to guess.</p>
        <div className="actions">
          <button type="button" className="primary" onClick={() => update({ step: 4 })}>
            Go to the brief
          </button>
        </div>
      </>
    );

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (locked) return update({ step: 3 });
    if (questions.some((q) => !q.text.trim())) return setError("Every question needs some text.");
    if (!questions.some((q) => guess(q.id).text.trim())) return setError("Write at least one guess first.");
    update({ locked: true, step: 3 });
  };

  return (
    <form onSubmit={submit}>
      <p>Imagine you started today without asking. What would you have built? Leave a guess empty if you have none.</p>
      <ol className="cards">
        {questions.map((q, i) => (
          <li key={q.id}>
            <label htmlFor={`q-${q.id}`}>Question {i + 1} for the client</label>
            <input
              id={`q-${q.id}`}
              value={q.text}
              maxLength={500}
              readOnly={locked}
              onChange={(e) => update({ questions: questions.map((o) => (o.id === q.id ? { ...o, text: e.target.value } : o)) })}
            />
            <div className="guess">
              <label>
                Your guess
                <input value={guess(q.id).text} maxLength={500} readOnly={locked} onChange={(e) => set(q.id, { text: e.target.value })} />
              </label>
              <label>
                Hours to redo it if wrong
                <input type="number" min="0" max="1000" step="0.5" value={guess(q.id).hours} readOnly={locked} onChange={(e) => set(q.id, { hours: e.target.value })} />
              </label>
            </div>
          </li>
        ))}
      </ol>
      <ErrorNote text={error} />
      <p className="muted">{locked ? "Your guesses are locked." : "Lock these before you read the reply, so the comparison is fair."}</p>
      <div className="actions">
        <CopyButton label="Copy questions for client" text={questions.map((q, i) => `${i + 1}. ${q.text}`).join("\n")} />
        {locked && (
          <button type="button" onClick={() => update({ locked: false, answers: [], compareMode: null })}>
            Unlock and clear the comparison
          </button>
        )}
        <button className="primary">{locked ? "Continue" : "Lock my guesses"}</button>
      </div>
    </form>
  );
}
