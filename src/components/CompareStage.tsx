"use client";

import { TOPICS, type Item } from "@/lib/types";
import { clientWords, isWrong, score } from "@/lib/understanding";
import type { Project, Tell, Update } from "./project";
import { Thread } from "./ui";

/** Freelancer only: what they understood next to what the client wants. */
export function CompareStage({ project, update, tell }: { project: Project; update: Update; tell: Tell }) {
  const items = project.items!;
  const total = score(items);
  const answered = items.filter((i) => !i.text && clientWords(i)).length;
  const set = (id: string, change: Partial<Item>) => update({ items: items.map((i) => (i.id === id ? { ...i, ...change } : i)) });
  const rows = items.filter((i) => i.from === "freelancer" || i.verdict === "different");
  // Wrong guesses first, because they are what the freelancer must act on.
  const rank = (i: Item) => (isWrong(i) ? 0 : !i.text ? 1 : 2);

  return (
    <>
      <div className="columns">
        <div className="block stat confirmed">
          <h3>You got right</h3>
          <strong>
            {total.right} of {total.total}
          </strong>
          <progress max={total.total || 1} value={total.right} aria-label="Guesses you got right" />
        </div>
        <div className="block stat unclear">
          <h3>Different from what they want</h3>
          <strong>{total.wrong}</strong>
          <p>{answered ? `${answered} ${answered === 1 ? "question" : "questions"} also answered` : "No extra answers"}</p>
        </div>
        <div className="block stat missing">
          <h3>Would have been wasted</h3>
          <strong>{total.hours} hours</strong>
          <p>Based on your own estimates</p>
        </div>
      </div>
      <ul className="compare">
        {[...rows]
          .sort((a, b) => rank(a) - rank(b))
          .map((i) => {
            const words = clientWords(i);
            const wrong = isWrong(i);
            const [kind, name] = wrong ? ["different", "Different"] : !i.text ? (words ? ["answered", "New answer"] : ["to_be_confirmed", "Still open"]) : ["agreed", "Right"];
            return (
              <li key={i.id} className="card">
                <div className="row">
                  <span className="topic">{TOPICS[i.topic].label}</span>
                  <span className={`tag ${kind}`}>{name}</span>
                </div>
                {i.question && <p className="muted">{i.question}</p>}
                <div className="versions">
                  <div>
                    <h4>{i.from === "client" ? "Taken from their message" : "What you understood"}</h4>
                    <p className="text">{i.text || "You asked"}</p>
                  </div>
                  <div className={wrong ? "unclear" : "confirmed"}>
                    <h4>What they want</h4>
                    <p className="text">{i.verdict === "right" ? "The same" : words || "No answer yet"}</p>
                  </div>
                </div>
                {i.text && i.verdict === "different" && i.from === "freelancer" && (
                  <div className="row wrap">
                    <label className="inline">
                      Hours to redo
                      <input type="number" min="0" max="1000" step="0.5" placeholder="0" value={i.hours} onChange={(e) => set(i.id, { hours: e.target.value })} />
                    </label>
                    <button type="button" className="link" onClick={() => set(i.id, { overruled: !i.overruled })}>
                      {i.overruled ? "Count as different" : "Count as right"}
                    </button>
                  </div>
                )}
                {i.thread.length > 0 && (
                  <Thread
                    item={i}
                    role="freelancer"
                    skip={i.settled}
                    label="Reply to the client"
                    button="Reply"
                    set={(change) => set(i.id, change)}
                    onPost={(thread) => {
                      set(i.id, { thread, drafts: { ...i.drafts, freelancer: "" } });
                      tell("client", "Your freelancer replied to your response.");
                    }}
                  />
                )}
              </li>
            );
          })}
      </ul>
      {!project.briefOpen && (
        <div className="actions">
          <button type="button" className="main" onClick={() => update({ briefOpen: true })}>
            Create the final brief
          </button>
        </div>
      )}
    </>
  );
}
