"use client";

import { briefText, buildBrief, checklist, TBC } from "@/lib/brief";
import { MAX_TEXT, TOPICS, TOPIC_KEYS, type Topic } from "@/lib/types";
import type { Project, Update } from "./project";
import { Badge, CopyButton } from "./ui";

export function BriefStage({ project, update }: { project: Project; update: Update }) {
  const { edits, added } = project;
  const lines = buildBrief(project.items!, edits, added);
  const deliverables = checklist(lines);
  const open = lines.filter((l) => l.label === "to_be_confirmed").length;

  const add = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = String(data.get("text")).trim();
    if (!text) return;
    update({ added: [...added, { id: crypto.randomUUID(), topic: data.get("topic") as Topic, text, label: "proposed" }] });
    form.reset();
  };

  return (
    <div className="card brief">
      <div className="row wrap intro">
        <div>
          <h3>{open ? `${open} ${open === 1 ? "detail still needs" : "details still need"} an answer` : "Every detail is settled"}</h3>
          <p>Anything you change is marked Proposed, because the client has not agreed to it.</p>
          {project.estimate.trim() && <p>Time to build: {project.estimate.trim()} (your estimate)</p>}
        </div>
        <CopyButton label="Copy brief" text={briefText(lines, project.estimate)} />
      </div>
      <ul className="lines">
        {lines.map((l) => (
          <li key={l.id}>
            <label htmlFor={l.id}>{TOPICS[l.topic].label}</label>
            <div>
              <textarea
                id={l.id}
                rows={1}
                maxLength={MAX_TEXT}
                placeholder={TBC}
                value={l.label === "to_be_confirmed" ? (edits[l.id] ?? "") : l.text}
                onChange={(e) => update({ edits: { ...edits, [l.id]: e.target.value } })}
              />
              {l.quote && l.quote !== l.text && <p className="muted">They wrote: &quot;{l.quote}&quot;</p>}
              {edits[l.id] !== undefined && (
                <button type="button" className="link" onClick={() => update({ edits: Object.fromEntries(Object.entries(edits).filter(([id]) => id !== l.id)) })}>
                  Undo my change
                </button>
              )}
              {added.some((a) => a.id === l.id) && (
                <button type="button" className="link" onClick={() => update({ added: added.filter((a) => a.id !== l.id) })}>
                  Remove line
                </button>
              )}
            </div>
            <Badge kind={l.label} />
          </li>
        ))}
      </ul>
      <form className="add" onSubmit={add}>
        <select name="topic" aria-label="Topic for the new line">
          {TOPIC_KEYS.map((t) => (
            <option key={t} value={t}>
              {TOPICS[t].label}
            </option>
          ))}
        </select>
        <input name="text" aria-label="New line" placeholder="Add your own line" maxLength={500} />
        <button>Add line</button>
      </form>
      <div className="checks">
        <h3>Deliverables checklist</h3>
        {deliverables.map((l) => (
          <label key={l.id}>
            <input type="checkbox" />
            {l.text}
          </label>
        ))}
        {!deliverables.length && <p>Nothing is confirmed yet.</p>}
      </div>
    </div>
  );
}
