"use client";

import { TOPICS, type Item } from "@/lib/types";
import { agreedChange, clientWords, isPending, isWrong, score } from "@/lib/understanding";
import { UNCONFIRMED, type Project, type Tell, type Update } from "./project";
import { Icon, Notes, submitOnEnter } from "./ui";

/** Freelancer only: what they understood next to what the client wants. */
export function CompareStage({ project, update, tell }: { project: Project; update: Update; tell: Tell }) {
  const items = project.items!;
  const total = score(items);
  const answered = items.filter((i) => !i.text && clientWords(i)).length;
  const set = (id: string, change: Partial<Item>) => update({ items: items.map((i) => (i.id === id ? { ...i, ...change } : i)) });
  const rows = items.filter((i) => i.from === "freelancer" || i.verdict === "different");
  const waiting = items.filter(isPending).length;
  /** Only the latest suggestion waits for an answer, so a new one replaces it. Without text it is taken back. */
  const suggest = (item: Item, text = "") => {
    const thread = isPending(item) ? item.thread.slice(0, -1) : item.thread;
    const next: Item = text ? { ...item, thread: [...thread, { by: "freelancer", text }], drafts: { ...item.drafts, freelancer: "" } } : { ...item, thread };
    update({ items: items.map((i) => (i.id === item.id ? next : i)), ...UNCONFIRMED });
    if (text) tell("client", "Your freelancer suggested a change. Do you agree?");
  };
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
            const change = agreedChange(i);
            const pending = isPending(i);
            const notes = i.thread.slice(i.settled);
            const draft = i.drafts.freelancer;
            const [kind, name] = pending ? ["to_be_confirmed", "Waiting for client"] : change ? ["agreed", "Change agreed"] : wrong ? ["different", "Different"] : !i.text ? (words ? ["answered", "New answer"] : ["to_be_confirmed", "Still open"]) : ["agreed", "Right"];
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
                  <div className={wrong && !change ? "unclear" : "confirmed"}>
                    <h4>{change ? "What you both agreed" : "What they want"}</h4>
                    <p className="text">{change ? change : i.verdict === "right" ? "The same" : words || "No answer yet"}</p>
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
                <Notes notes={notes} role="freelancer">
                  {pending && (
                    <button type="button" className="link" onClick={() => suggest(i)}>
                      Take back this change
                    </button>
                  )}
                </Notes>
                {(!i.text || i.verdict === "different" || notes.length > 0) && (
                  <form
                    className="answer box"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (draft.trim()) suggest(i, draft.trim());
                    }}
                  >
                    <textarea
                      rows={1}
                      maxLength={1000}
                      aria-label={`Suggest a change: ${i.text || i.question}`}
                      placeholder="Suggest a change. The client will be asked to agree."
                      value={draft}
                      onChange={(e) => set(i.id, { drafts: { ...i.drafts, freelancer: e.target.value } })}
                      onKeyDown={submitOnEnter}
                    />
                    <button className="main send" aria-label="Send the change to the client" disabled={!draft.trim()}>
                      <Icon name="send" />
                    </button>
                  </form>
                )}
              </li>
            );
          })}
      </ul>
      {!project.briefOpen && (
        <div className="actions spread">
          <p role="status">
            {waiting
              ? `Waiting for ${project.name} to answer ${waiting} suggested ${waiting === 1 ? "change" : "changes"}.`
              : project.confirmed
                ? "Details confirmed. You can create the brief now."
                : "Check everything above, then confirm it to unlock the brief."}
          </p>
          <button type="button" className={project.confirmed ? "" : "main"} disabled={waiting > 0 || project.confirmed} onClick={() => update({ confirmed: true })}>
            {project.confirmed && <Icon name="check" />} {project.confirmed ? "Details confirmed" : "Confirm the details"}
          </button>
          <button type="button" className="main" disabled={!project.confirmed} onClick={() => update({ briefOpen: true })}>
            Create the final brief
          </button>
        </div>
      )}
    </>
  );
}
