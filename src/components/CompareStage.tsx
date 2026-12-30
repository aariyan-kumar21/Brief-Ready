"use client";

import { isClosed } from "@/lib/document";
import { TOPICS, type Item } from "@/lib/types";
import { agreedChange, answerRequests, clientWords, compared, isChanged, isWrong, score, waitsFor } from "@/lib/understanding";
import { UNCONFIRMED, type Project, type Tell, type Update } from "./project";
import { Icon, Notes, submitOnEnter } from "./ui";

/** Freelancer only: what they understood next to what the client wants. */
export function CompareStage({ project, update, tell }: { project: Project; update: Update; tell: Tell }) {
  const items = project.items!;
  const total = score(items);
  const set = (id: string, change: Partial<Item>) => update({ items: items.map((i) => (i.id === id ? { ...i, ...change } : i)) });
  const waiting = items.filter((i) => waitsFor(i) === "client").length;
  const requests = items.filter((i) => waitsFor(i) === "freelancer").length;
  const replace = (item: Item, change: Partial<Item>) => ({ items: items.map((i) => (i.id === item.id ? { ...i, ...change } : i)), ...UNCONFIRMED });
  /** Only the latest suggestion waits for an answer, so a new one replaces it. Without text it is taken back. */
  const suggest = (item: Item, text = "") => {
    const rest = waitsFor(item) === "client" ? { ...item, thread: item.thread.slice(0, -1) } : item;
    // Suggesting something else means not accepting what the client asked for. Taking it back opens their request again.
    if (!text) return update(replace(item, { thread: answerRequests(rest, undefined) }));
    update(replace(item, { thread: [...answerRequests(rest, "no"), { by: "freelancer", text }], drafts: { ...item.drafts, freelancer: "" } }));
    tell("client", "Your freelancer suggested a change. Do you agree?");
  };
  const accept = (item: Item) => {
    // The freelancer's own wording in the brief was for the old answer.
    const { [item.id]: _, ...edits } = project.edits;
    update({ ...replace(item, { thread: answerRequests(item, "yes"), overruled: undefined }), edits });
    tell("client", `Your freelancer accepted your change on: ${TOPICS[item.topic].label}.`);
  };
  // Requests from the client first, then changes, because they are what the freelancer must act on.
  const rank = (i: Item) => (waitsFor(i) === "freelancer" ? 0 : isChanged(i) ? 1 : !i.text ? 2 : 3);

  return (
    <>
      <div className="columns">
        <div className="block stat confirmed">
          <h3>You got right</h3>
          <strong>
            {total.right} of {total.total}
          </strong>
          <progress max={total.total || 1} value={total.right} aria-label="Points and questions you got right" />
        </div>
        <div className="block stat unclear">
          <h3>Different from what they want</h3>
          <strong>{total.changed}</strong>
          <p>{total.open ? `${total.open} ${total.open === 1 ? "answer is" : "answers are"} still open` : "Every question is answered"}</p>
        </div>
        <div className="block stat missing">
          <h3>Extra time for changes</h3>
          <strong>
            {total.hours > 0 && "+"}
            {total.hours} {total.hours === 1 ? "hour" : "hours"}
          </strong>
          <p>{!total.changed ? "Nothing changed" : total.hours ? "Added up from your estimates below" : "Add your estimate to each change below"}</p>
        </div>
      </div>
      <ul className="compare">
        {compared(items)
          .sort((a, b) => rank(a) - rank(b))
          .map((i) => {
            const words = clientWords(i);
            const wrong = isWrong(i);
            const change = agreedChange(i);
            const waits = waitsFor(i);
            const changed = isChanged(i);
            const notes = i.thread.slice(i.settled);
            const draft = i.drafts.freelancer;
            const [kind, name] = waits ? ["to_be_confirmed", waits === "client" ? "Waiting for client" : "Client asked for a change"] : change ? ["agreed", "Change agreed"] : wrong ? ["different", "Different"] : !i.text || !i.verdict ? (words ? ["answered", "New answer"] : ["to_be_confirmed", "Still open"]) : ["agreed", "Right"];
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
                  <div className={wrong && !change ? "unclear" : change || words || i.verdict === "right" ? "confirmed" : "missing"}>
                    <h4>{change ? "What you both agreed" : "What they want"}</h4>
                    <p className="text">{change ? change : i.verdict === "right" ? "The same" : words || "No answer yet"}</p>
                  </div>
                </div>
                {(changed || i.overruled) && (
                  <div className="row wrap">
                    <label className="inline">
                      Extra hours for this change
                      <input type="number" min="0" max="1000" step="0.5" placeholder="0" value={i.hours} onChange={(e) => set(i.id, { hours: e.target.value })} />
                    </label>
                    {!change && (
                      <button type="button" className="link" onClick={() => set(i.id, { overruled: !i.overruled })}>
                        {i.overruled ? "Count as different" : "Count as right"}
                      </button>
                    )}
                  </div>
                )}
                <Notes notes={notes} role="freelancer">
                  {waits === "freelancer" && (
                    <div className="choices">
                      <button type="button" className="main" onClick={() => accept(i)}>
                        <Icon name="check" /> Accept this change
                      </button>
                    </div>
                  )}
                  {waits === "client" && (
                    <button type="button" className="link" onClick={() => suggest(i)}>
                      Take back this change
                    </button>
                  )}
                </Notes>
                {!isClosed(project.brief) && (!i.text || i.verdict !== "right" || notes.length > 0) && (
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
                      placeholder={waits === "freelancer" ? "Do not agree? Suggest something else." : "Suggest a change. The client will be asked to agree."}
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
            {requests
              ? `${project.name} asked for ${requests} ${requests === 1 ? "change" : "changes"}. Accept or suggest something else first.`
              : waiting
              ? `Waiting for ${project.name} to answer ${waiting} suggested ${waiting === 1 ? "change" : "changes"}.`
              : project.confirmed
                ? "Details confirmed. You can create the brief now."
                : "Check everything above, then confirm it to unlock the brief."}
          </p>
          <button type="button" className={project.confirmed ? "" : "main"} disabled={waiting + requests > 0 || project.confirmed} onClick={() => update({ confirmed: true })}>
            {project.confirmed && <Icon name="check" />} {project.confirmed ? "Details confirmed" : "Confirm the details"}
          </button>
          <button type="button" className="main" disabled={!project.confirmed} onClick={() => update({ briefOpen: true, brief: project.brief && { ...project.brief, status: project.brief.status === "changes" ? "changes" : "editing" } })}>
            Create the final brief
          </button>
        </div>
      )}
    </>
  );
}
