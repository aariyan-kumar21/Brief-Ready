"use client";

import { useState } from "react";
import { summarise } from "@/lib/compare";
import { MAX_TEXT, type Answer, type Mode } from "@/lib/types";
import { post, type StepProps } from "./state";
import { Badge, ErrorNote } from "./ui";

export function ReplyStep({ state, update }: StepProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { questions, guesses, answers, reply, compareMode } = state;

  const compare = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!reply.trim()) return setError("Paste your client's reply first.");
    setBusy(true);
    setError("");
    try {
      const result = await post<{ answers: Answer[]; mode: Mode }>("/api/compare", {
        reply,
        basic: state.basic,
        questions: questions.map((q) => ({ id: q.id, text: q.text, guess: guesses[q.id]?.text ?? "" })),
      });
      update({ answers: result.answers, compareMode: result.mode });
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };
  const set = (id: string, change: Partial<Answer>) => update({ answers: answers.map((a) => (a.id === id ? { ...a, ...change } : a)) });
  const total = summarise(questions, guesses, answers);

  return (
    <>
      <form onSubmit={compare}>
        <label htmlFor="reply">Client&apos;s reply</label>
        <textarea
          id="reply"
          rows={6}
          maxLength={MAX_TEXT}
          value={reply}
          disabled={busy}
          onChange={(e) => update({ reply: e.target.value, answers: [], compareMode: null })}
        />
        {!state.basic && <p className="muted">The reply and your guesses are sent to Google for the comparison.</p>}
        <ErrorNote text={error} />
        <div className="actions">
          <button className={answers.length ? "" : "primary"} disabled={busy}>
            {busy ? "Comparing…" : answers.length ? "Compare again" : "Compare with my guesses"}
          </button>
        </div>
      </form>

      {answers.length > 0 && (
        <section aria-label="Comparison">
          <div className="result" role="status">
            <p>
              <strong>
                {total.wrong} of {total.guessed}
              </strong>
              guesses were wrong
            </p>
            <p>
              <strong>{total.hours} hours</strong>
              at risk, based on your estimates
            </p>
          </div>
          {compareMode === "basic" && (
            <p className="note">
              {state.basic ? "" : "The AI is unavailable. "}Choose Match or Different for each answer. Numbered replies are lined up for you.
            </p>
          )}
          <ol className="cards">
            {questions.map((q) => {
              const answer = answers.find((a) => a.id === q.id)!;
              const guess = guesses[q.id]?.text.trim();
              return (
                <li key={q.id}>
                  <div className="row">
                    <strong>{q.text}</strong>
                    {(guess || answer.result === "not_answered") && <Badge kind={answer.result} />}
                  </div>
                  <dl>
                    <dt>You guessed</dt>
                    <dd>{guess || "No guess"}</dd>
                    <dt>Client said</dt>
                    <dd>
                      {compareMode === "ai" && answer.said ? (
                        `"${answer.said}"`
                      ) : (
                        <input
                          aria-label={`Client's answer to: ${q.text}`}
                          placeholder="Copy the answer from the reply"
                          value={answer.said}
                          onChange={(e) => set(q.id, { said: e.target.value })}
                        />
                      )}
                    </dd>
                  </dl>
                  <div className="toggle" role="group" aria-label={`Result for: ${q.text}`}>
                    {(guess ? (["match", "different", "not_answered"] as const) : (["not_answered"] as const)).map((result) => (
                      <button key={result} type="button" aria-pressed={answer.result === result} onClick={() => set(q.id, { result })}>
                        {{ match: "Match", different: "Different", not_answered: "Not answered" }[result]}
                      </button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}
      <div className="actions">
        <button type="button" className={answers.length ? "primary" : ""} onClick={() => update({ step: 4 })}>
          {answers.length ? "Create the brief" : "Skip to the brief"}
        </button>
      </div>
    </>
  );
}
