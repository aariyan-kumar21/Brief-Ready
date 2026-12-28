"use client";

import { summarise } from "@/lib/compare";
import type { Answer } from "@/lib/types";
import { questionsFor, type Client, type Update } from "./client";
import { Badge } from "./ui";

const RESULTS = { match: "Match", different: "Different", not_answered: "Not answered" } as const;

export function CompareCard({ client, update, openBrief }: { client: Client; update: Update; openBrief: () => void }) {
  const { answers, guesses, compareMode } = client;
  const questions = questionsFor(client);
  const total = summarise(questions, guesses, answers);
  const set = (id: string, change: Partial<Answer>) => update({ answers: answers.map((a) => (a.id === id ? { ...a, ...change } : a)) });

  return (
    <>
      {total.guessed > 0 ? (
        <div className={`result ${total.wrong ? "bad" : ""}`} role="status">
          <p>
            <strong>
              {total.wrong} of {total.guessed}
            </strong>
            {total.guessed === 1 ? "guess was wrong" : "guesses were wrong"}
          </p>
          <p>
            <strong>{total.hours} h</strong>
            of rework at risk, by your estimate
          </p>
        </div>
      ) : (
        <p>Here is what the client answered.</p>
      )}
      {compareMode === "basic" && <p className="note">{client.basic ? "" : "The AI is unavailable. "}Choose a result for each answer. Numbered replies are lined up for you.</p>}
      <ol className="card compare">
        {questions.map((q) => {
          const answer = answers.find((a) => a.id === q.id);
          if (!answer) return null;
          const guess = guesses[q.id]?.text.trim();
          return (
            <li key={q.id}>
              <div className="row">
                <p className="text">{q.text}</p>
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
                    <textarea rows={1} aria-label={`Client's answer to: ${q.text}`} placeholder="Copy the answer from the reply" value={answer.said} onChange={(e) => set(q.id, { said: e.target.value })} />
                  )}
                </dd>
              </dl>
              <div className="toggle" role="group" aria-label={`Result for: ${q.text}`}>
                {(Object.keys(RESULTS) as (keyof typeof RESULTS)[])
                  .filter((r) => guess || r === "not_answered")
                  .map((r) => (
                    <button key={r} type="button" aria-pressed={answer.result === r} onClick={() => set(q.id, { result: r })}>
                      {RESULTS[r]}
                    </button>
                  ))}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="actions">
        <button type="button" className="primary" onClick={openBrief}>
          Open the brief
        </button>
      </div>
    </>
  );
}
