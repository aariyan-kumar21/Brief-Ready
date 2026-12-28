"use client";

import type { Guess } from "@/lib/types";
import { questionsFor, type Client, type Update } from "./client";
import { CopyButton } from "./ui";

export function GuessCard({ client, update }: { client: Client; update: Update }) {
  const { guesses, locked, review } = client;
  const questions = questionsFor(client);
  if (!questions.length) return <p>Everything is clear, so there is nothing to ask. Your brief is ready.</p>;

  const set = (id: string, change: Partial<Guess>) => {
    const old = guesses[id] ?? { text: "", hours: "" };
    update({ guesses: { ...guesses, [id]: { ...old, ...change } } });
  };
  const reword = (id: string, question: string) =>
    update({ review: { ...review!, points: review!.points.map((p) => (p.id === id ? { ...p, question } : p)) } });
  const guessed = questions.some((q) => guesses[q.id]?.text.trim());
  const blank = questions.some((q) => !q.text.trim());

  return (
    <>
      <p>
        <strong>Guess Check.</strong>{" "}
        {locked
          ? "Your guesses are locked. Send these questions, then paste the reply below."
          : "Before you ask the client, write what you would have built. You will see later which guesses were wrong."}
      </p>
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          update({ locked: true });
        }}
      >
        <ol className="questions">
          {questions.map((q, i) => (
            <li key={q.id}>
              <textarea className="question" rows={1} maxLength={500} aria-label={`Question ${i + 1}`} value={q.text} readOnly={locked} onChange={(e) => reword(q.id, e.target.value)} />
              <div className="guess">
                <label>
                  Your guess
                  <input value={guesses[q.id]?.text ?? ""} maxLength={500} readOnly={locked} placeholder={locked ? "No guess" : "What you would assume"} onChange={(e) => set(q.id, { text: e.target.value })} />
                </label>
                <label>
                  Hours to redo
                  <input type="number" min="0" max="1000" step="0.5" value={guesses[q.id]?.hours ?? ""} readOnly={locked} placeholder="0" onChange={(e) => set(q.id, { hours: e.target.value })} />
                </label>
              </div>
            </li>
          ))}
        </ol>
        <div className="actions">
          {locked ? (
            <>
              <button type="button" onClick={() => update({ locked: false, replies: [], answers: [], compareMode: null })}>
                {client.replies.length ? "Unlock and clear the reply" : "Unlock"}
              </button>
              <CopyButton primary label="Copy questions" text={questions.map((q, i) => `${i + 1}. ${q.text}`).join("\n")} />
            </>
          ) : (
            <button className="primary" disabled={blank}>
              {guessed ? "Lock my guesses" : "Continue without guesses"}
            </button>
          )}
        </div>
      </form>
    </>
  );
}
