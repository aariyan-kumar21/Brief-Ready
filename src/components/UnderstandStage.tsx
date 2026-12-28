"use client";

import { TOPICS, TOPIC_KEYS, type Extra, type Guess, type Item, type Topic } from "@/lib/types";
import { makeItems, openPoints } from "@/lib/understanding";
import type { Project, Tell, Update } from "./project";
import { Icon, Thread } from "./ui";

const HOURS = { type: "number", min: "0", max: "1000", step: "0.5", placeholder: "0" } as const;

/** Freelancer: write what you think the client wants, then send it for review. */
export function UnderstandForm({ project, update, tell }: { project: Project; update: Update; tell: Tell }) {
  const { review, guesses, extras } = project;
  const open = openPoints(review!.points);
  const setGuess = (id: string, change: Partial<Guess>) => update({ guesses: { ...guesses, [id]: { ...(guesses[id] ?? { text: "", hours: "" }), ...change } } });
  const setExtra = (id: string, change: Partial<Extra>) => update({ extras: extras.map((e) => (e.id === id ? { ...e, ...change } : e)) });
  const items = makeItems(review!.points, guesses, extras);
  const guessed = items.filter((i) => i.from === "freelancer" && i.text).length;
  const asked = items.filter((i) => !i.text).length;

  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault();
        update({ items });
        tell("client", "Your freelancer wrote down what they understood. Please check it.");
      }}
    >
      <div className="intro">
        <h3>What do you think they want?</h3>
        <p>Write what you would build. Leave a box empty to ask the client instead. They will not see your hours.</p>
      </div>
      <ul className="fields">
        {open.map((p) => (
          <li key={p.id}>
            <span className="topic">{TOPICS[p.topic].label}</span>
            <label htmlFor={`g-${p.id}`}>{p.question}</label>
            <div className="pair">
              <textarea id={`g-${p.id}`} rows={1} maxLength={1000} placeholder="I think you want…" value={guesses[p.id]?.text ?? ""} onChange={(e) => setGuess(p.id, { text: e.target.value })} />
              <label>
                Hours to redo
                <input {...HOURS} value={guesses[p.id]?.hours ?? ""} onChange={(e) => setGuess(p.id, { hours: e.target.value })} />
              </label>
            </div>
          </li>
        ))}
        {extras.map((x) => (
          <li key={x.id}>
            <div className="row">
              <select aria-label="Topic" value={x.topic} onChange={(e) => setExtra(x.id, { topic: e.target.value as Topic })}>
                {TOPIC_KEYS.map((t) => (
                  <option key={t} value={t}>
                    {TOPICS[t].label}
                  </option>
                ))}
              </select>
              <button type="button" className="icon small" aria-label="Remove this line" onClick={() => update({ extras: extras.filter((o) => o.id !== x.id) })}>
                <Icon name="close" />
              </button>
            </div>
            <div className="pair">
              <textarea rows={1} maxLength={1000} aria-label="Something else you would include" placeholder="I would also include…" value={x.text} onChange={(e) => setExtra(x.id, { text: e.target.value })} />
              <label>
                Hours to redo
                <input {...HOURS} value={x.hours} onChange={(e) => setExtra(x.id, { hours: e.target.value })} />
              </label>
            </div>
          </li>
        ))}
      </ul>
      <div className="actions spread">
        <button type="button" onClick={() => update({ extras: [...extras, { id: crypto.randomUUID(), topic: "features", text: "", hours: "" }] })}>
          <Icon name="plus" /> Add a feature
        </button>
        <span className="muted">
          {guessed} written, {asked} to ask
        </span>
        <button className="main" disabled={!items.length}>
          Send to client
        </button>
      </div>
    </form>
  );
}

/** Freelancer: the understanding after it was sent, while the client is reviewing it. */
export const SentUnderstanding = ({ items }: { items: Item[] }) => (
  <ul className="card plain">
    {items
      .filter((i) => i.from === "freelancer")
      .map((i) => (
        <li key={i.id}>
          <span className="topic">{TOPICS[i.topic].label}</span>
          <p className="text">{i.text || i.question}</p>
          {!i.text && <p className="muted">You asked the client</p>}
        </li>
      ))}
  </ul>
);

/** Client: agree with each point, or say what you want instead. */
export function ClientReview({ project, update, tell }: { project: Project; update: Update; tell: Tell }) {
  const { reviewed } = project;
  const items = project.items!;
  const setItems = (change: (i: Item) => Item) => update({ items: items.map(change) });
  const set = (id: string, change: Partial<Item>) => setItems((i) => (i.id === id ? { ...i, ...change } : i));
  /** Text typed but not added still counts, so nothing the client wrote is lost. */
  const withDraft = (i: Item): Item =>
    i.drafts.client.trim() ? { ...i, verdict: "different", thread: [...i.thread, { by: "client", text: i.drafts.client.trim() }], drafts: { ...i.drafts, client: "" } } : i;
  const undecided = items.map(withDraft).filter((i) => i.text && (!i.verdict || (i.verdict === "different" && !i.thread.some((n) => n.by === "client"))));

  const send = () => {
    setItems((i) => {
      const done = withDraft(i);
      return { ...done, settled: done.thread.length };
    });
    update({ reviewed: true });
    tell("freelancer", `${project.name} reviewed your understanding. See what you got right.`);
  };

  return (
    <>
      <ul className="review">
        {items.map((i) => {
          const asked = !i.text;
          const showThread = asked || i.verdict === "different" || i.thread.length > 0;
          return (
            <li key={i.id} className={`card ${i.verdict ?? ""}`}>
              <div className="row">
                <span className="topic">{TOPICS[i.topic].label}</span>
                {i.from === "client" && <span className="muted">From your message</span>}
              </div>
              {i.question && <p className={asked ? "text" : "muted"}>{i.question}</p>}
              {i.text && <p className="text">{i.text}</p>}
              {i.text && !reviewed && (
                <div className="choices" role="group" aria-label={`Is this right? ${i.text}`}>
                  <button type="button" aria-pressed={i.verdict === "right"} onClick={() => set(i.id, { verdict: "right" })}>
                    <Icon name="check" /> Yes, that&apos;s right
                  </button>
                  <button type="button" aria-pressed={i.verdict === "different"} onClick={() => set(i.id, { verdict: "different" })}>
                    <Icon name="chat" /> Not quite
                  </button>
                </div>
              )}
              {showThread && (
                <Thread
                  item={i}
                  role="client"
                  label={reviewed ? "Add a comment" : asked ? "Your answer" : "This is what I want"}
                  button={reviewed ? "Send" : "Add"}
                  set={(change) => set(i.id, change)}
                  onPost={(thread) => {
                    set(i.id, { thread, drafts: { ...i.drafts, client: "" }, ...(reviewed ? {} : { verdict: "different" as const }) });
                    if (reviewed) tell("freelancer", `${project.name} added a comment.`);
                  }}
                />
              )}
            </li>
          );
        })}
      </ul>
      {reviewed ? (
        <p className="note" role="status">
          Your review was sent. Your freelancer is preparing the brief.
        </p>
      ) : (
        <div className="dock">
          <span role="status">{undecided.length ? `${undecided.length} left to check` : "Everything is checked"}</span>
          {undecided.some((i) => !i.verdict) && (
            <button type="button" onClick={() => setItems((i) => (i.text && !i.verdict ? { ...i, verdict: "right" } : i))}>
              The rest is right
            </button>
          )}
          <button type="button" className="main" disabled={undecided.length > 0} onClick={send}>
            Send review
          </button>
        </div>
      )}
    </>
  );
}
