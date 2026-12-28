"use client";

import { briefText, checklist, TBC } from "@/lib/brief";
import { MAX_TEXT, TOPICS, TOPIC_KEYS, type Topic } from "@/lib/types";
import { briefFor, type Client, type Update } from "./client";
import { Badge, CopyButton, Icon } from "./ui";

export function BriefPanel({ client, update, close }: { client: Client; update: Update; close: () => void }) {
  const lines = briefFor(client);
  const deliverables = checklist(lines);
  const open = lines.filter((l) => l.label === "to_be_confirmed").length;

  const add = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = String(data.get("text")).trim();
    if (!text) return;
    update({ added: [...client.added, { id: crypto.randomUUID(), topic: data.get("topic") as Topic, text, label: "proposed" }] });
    form.reset();
  };

  return (
    <aside className="brief" aria-label="Project brief">
      <header>
        <h2>Project brief</h2>
        <CopyButton label="Copy" text={briefText(lines)} />
        <button type="button" className="icon" aria-label="Close the brief" onClick={close}>
          <Icon name="close" />
        </button>
      </header>
      <div className="scroll">
        <p className="muted">
          {open ? `${open} ${open === 1 ? "detail needs" : "details need"} an answer. ` : "Every detail is filled in. "}
          Anything you change is marked Proposed until the client agrees.
        </p>
        <ul className="lines">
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
                value={l.label === "to_be_confirmed" ? (client.edits[l.id] ?? "") : l.text}
                onChange={(e) => update({ edits: { ...client.edits, [l.id]: e.target.value } })}
              />
              {l.quote && l.quote !== l.text && <p className="muted">They wrote: &quot;{l.quote}&quot;</p>}
              {client.edits[l.id] !== undefined && (
                <button type="button" className="link" onClick={() => update({ edits: Object.fromEntries(Object.entries(client.edits).filter(([id]) => id !== l.id)) })}>
                  Undo my change
                </button>
              )}
              {client.added.some((a) => a.id === l.id) && (
                <button type="button" className="link" onClick={() => update({ added: client.added.filter((a) => a.id !== l.id) })}>
                  Remove line
                </button>
              )}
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
          <button>Add</button>
        </form>
        <h3>Deliverables checklist</h3>
        {deliverables.map((l) => (
          <label key={l.id} className="check">
            <input type="checkbox" />
            {l.text}
          </label>
        ))}
        {!deliverables.length && <p className="muted">Nothing is confirmed yet.</p>}
      </div>
    </aside>
  );
}
