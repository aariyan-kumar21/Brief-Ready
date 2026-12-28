"use client";

import { briefText, buildBrief, checklist, TBC } from "@/lib/brief";
import { MAX_TEXT, TOPICS, TOPIC_KEYS, type Topic } from "@/lib/types";
import type { StepProps } from "./state";
import { Badge, CopyButton } from "./ui";

export function BriefStep({ state, update }: StepProps) {
  const lines = buildBrief({ ...state, points: state.review!.points });
  const deliverables = checklist(lines);
  const open = lines.filter((l) => l.label === "to_be_confirmed").length;

  const add = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = String(data.get("text")).trim();
    if (!text) return;
    update({ added: [...state.added, { id: crypto.randomUUID(), topic: data.get("topic") as Topic, text, label: "proposed" }] });
    form.reset();
  };

  return (
    <>
      <p>
        {open ? `${open} ${open === 1 ? "detail still needs" : "details still need"} an answer.` : "Every detail is filled in."}{" "}
        <span className="muted">Anything you change is marked Proposed until the client agrees.</span>
      </p>
      <ul className="cards">
        {lines.map((l) => (
          <li key={l.id}>
            <div className="row">
              <label htmlFor={l.id}>{TOPICS[l.topic].label}</label>
              <Badge kind={l.label} />
            </div>
            <textarea
              id={l.id}
              rows={1}
              maxLength={MAX_TEXT}
              placeholder={TBC}
              value={l.label === "to_be_confirmed" ? (state.edits[l.id] ?? "") : l.text}
              onChange={(e) => update({ edits: { ...state.edits, [l.id]: e.target.value } })}
            />
            {l.quote && <p className="muted">Client wrote: &quot;{l.quote}&quot;</p>}
            {state.edits[l.id] !== undefined && (
              <button
                type="button"
                className="link"
                onClick={() => update({ edits: Object.fromEntries(Object.entries(state.edits).filter(([id]) => id !== l.id)) })}
              >
                Undo my change
              </button>
            )}
            {state.added.some((a) => a.id === l.id) && (
              <button type="button" className="link" onClick={() => update({ added: state.added.filter((a) => a.id !== l.id) })}>
                Remove line
              </button>
            )}
          </li>
        ))}
      </ul>

      <form className="add" onSubmit={add}>
        <label>
          Topic
          <select name="topic">
            {TOPIC_KEYS.map((t) => (
              <option key={t} value={t}>
                {TOPICS[t].label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Add your own line
          <input name="text" maxLength={500} />
        </label>
        <button>Add line</button>
      </form>

      <section aria-labelledby="deliverables">
        <h3 id="deliverables">Deliverables checklist</h3>
        {deliverables.length ? (
          deliverables.map((l) => (
            <label key={l.id} className="choice">
              <input type="checkbox" />
              <span>{l.text}</span>
            </label>
          ))
        ) : (
          <p className="muted">Nothing is confirmed yet.</p>
        )}
      </section>
      <div className="actions">
        <CopyButton label="Copy brief" text={briefText(lines)} />
      </div>
    </>
  );
}
