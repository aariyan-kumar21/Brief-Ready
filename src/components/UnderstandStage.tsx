"use client";

import { useRef, useState } from "react";
import { isSuggested } from "@/lib/checklists";
import { isClosed } from "@/lib/document";
import { MAX_TEXT, TOPICS, TOPIC_KEYS, type Item, type Plan, type PlanPoint, type Point, type Question, type Topic } from "@/lib/types";
import { agreedChange, applyRevision, clientWords, makeItems, openPoints, startRevision, waitsFor } from "@/lib/understanding";
import { post } from "./post";
import { UNCONFIRMED, type Project, type Tell, type Update } from "./project";
import { CopyButton, Icon, Notes, submitOnEnter } from "./ui";

const GUIDE = [
  { status: "missing", title: "Missing" },
  { status: "unclear", title: "Unclear" },
  { status: "confirmed", title: "Confirmed" },
] as const;

/** What the client said and left out, as a reminder while writing. */
const Guide = ({ points }: { points: Point[] }) => (
  <dl className="guide">
    {GUIDE.map(({ status, title }) => {
      const group = points.filter((p) => p.status === status);
      return (
        group.length > 0 && (
          <div key={status}>
            <dt>{title}</dt>
            <dd>
              {group.map((p) => (
                <span key={p.id} className={`tag ${status === "missing" ? "to_be_confirmed" : status === "unclear" ? "different" : "confirmed"}`}>
                  {p.text}
                </span>
              ))}
            </dd>
          </div>
        )
      );
    })}
  </dl>
);

const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Editable list of points or questions. */
function Lines<T extends PlanPoint | Question>({ lines, name, placeholder, ai, set }: { lines: T[]; name: string; placeholder: string; ai: boolean; set: (lines: T[]) => void }) {
  const edit = (id: string, change: Partial<Question>) => set(lines.map((l) => (l.id === id ? { ...l, ...change } : l)));
  return (
    <>
      <ol className="lines-edit">
        {lines.map((l, i) => (
          <li key={l.id}>
            <select aria-label={`Topic of ${name} ${i + 1}`} value={l.topic} onChange={(e) => edit(l.id, { topic: e.target.value as Topic })}>
              {TOPIC_KEYS.map((t) => (
                <option key={t} value={t}>
                  {TOPICS[t].label}
                </option>
              ))}
            </select>
            <div>
              <textarea rows={1} maxLength={1000} aria-label={`${name} ${i + 1}`} placeholder={placeholder} value={l.text} onChange={(e) => edit(l.id, { text: e.target.value })} />
              {"quote" in l && l.quote && plain(l.quote) !== plain(l.text) && <p className="muted">You wrote: &quot;{l.quote}&quot;</p>}
              {ai && name === "Point" && l.id.startsWith("point-") && !("quote" in l && l.quote) && <p className="muted">Check this one. It does not match your words exactly.</p>}
              {isSuggested(l) && <p className="muted">Suggested in stage 1, not mentioned by the client.</p>}
            </div>
            <button type="button" className="icon small" aria-label={`Remove ${name.toLowerCase()} ${i + 1}`} onClick={() => set(lines.filter((o) => o.id !== l.id))}>
              <Icon name="close" />
            </button>
          </li>
        ))}
      </ol>
      <button type="button" className="link" onClick={() => set([...lines, { id: crypto.randomUUID(), topic: "features", text: "" } as T])}>
        Add a {name.toLowerCase()}
      </button>
    </>
  );
}

/** Freelancer: write everything you understood, turn it into points and questions, check them and send. */
export function UnderstandForm({ project, update, tell }: { project: Project; update: Update; tell: Tell }) {
  const { notes, estimate, asks } = project;
  const review = project.review!;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const result = useRef<HTMLDivElement>(null);
  // A plan made from an older request no longer fits, so it is not shown.
  const plan = project.plan?.request === review.message ? project.plan : null;
  // If the client chose not to use AI, their words are not sent to it here either.
  const basic = project.basic || project.planBasic;
  const setPlan = (change: Partial<Plan>) => update({ plan: { ...plan!, ...change } });
  // The questions picked in stage 1 come after the ones made from the notes.
  const allQuestions = plan ? [...plan.questions, ...asks] : [];
  const items = plan ? makeItems(review.points, { points: plan.points, questions: allQuestions }) : [];
  const written = items.filter((i) => i.from === "freelancer");
  const questions = written.filter((i) => !i.text);

  const summarise = async () => {
    setBusy(true);
    setError("");
    try {
      const next = await post<Plan>("/api/plan", { notes: notes.trim(), message: review.message, open: openPoints(review.points), asked: asks.map((a) => a.text), basic });
      // Never swap a summary the freelancer already has for the weaker version made when the AI is down.
      if (next.notice && plan) throw new Error("The AI is busy right now, so your summary below was kept. Please try again in a minute.");
      update({ plan: next });
      requestAnimationFrame(() => result.current?.scrollIntoView({ block: "start" }));
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };

  return (
    <>
      <form
        className="card notes"
        onSubmit={(e) => {
          e.preventDefault();
          summarise();
        }}
      >
        <div>
          <h3>What did you understand?</h3>
          <p className="muted">Use these as a guide, then write everything in your own words.</p>
        </div>
        <Guide points={review.points} />
        <textarea
          rows={8}
          maxLength={MAX_TEXT}
          aria-label="Everything you understood"
          placeholder={"I think you want…\nThe website should have…\nIt should not have…\nYou did not tell me…\nI would suggest…"}
          value={notes}
          onChange={(e) => update({ notes: e.target.value })}
        />
        {error && (
          <p className="note error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          {project.basic ? (
            <p className="muted">This request was checked without AI, so each sentence you write becomes one point.</p>
          ) : (
            <label className="privacy">
              <input type="checkbox" checked={!basic} onChange={(e) => update({ planBasic: !e.target.checked })} />
              <span>Use AI (Google, with Groq as a backup). Google may use the text to improve its products, so leave out private details.</span>
            </label>
          )}
          <button className={plan ? "" : "main"} disabled={busy || notes.trim().length < 10}>
            {busy ? "Summarising, please wait…" : plan ? "Summarise again" : "Summarise and make questions"}
          </button>
        </div>
      </form>

      <div role="status" className="sr-only">
        {busy ? "Summarising your text. This can take up to half a minute." : plan ? `${plan.points.length} points and ${allQuestions.length} questions are ready to check` : ""}
      </div>

      {plan && (
        <div className="card check" ref={result}>
          <div>
            <h3>Check this before you send it</h3>
            <p className="muted">
              {plan.mode === "ai" ? "AI wrote this from your text. Change anything that is not what you meant." : "This was made without AI. Change anything that is not right."}
              {plan.notes !== notes.trim() && " You have changed your text since. Summarising again replaces everything below."}
            </p>
          </div>
          {plan.notice && <p className="note">{plan.notice}</p>}
          <section aria-label="What you understood">
            <h4>What you understood</h4>
            <Lines lines={plan.points} name="Point" placeholder="The website should…" ai={plan.mode === "ai"} set={(points) => setPlan({ points })} />
          </section>
          <section aria-label="Questions for the client">
            <div className="row wrap">
              <h4>Questions for {project.name}</h4>
              {questions.length > 0 && <CopyButton label="Copy questions" text={questions.map((q, i) => `${i + 1}. ${q.question}`).join("\n")} />}
            </div>
            <Lines
              lines={allQuestions}
              name="Question"
              placeholder="What would you like to ask?"
              ai={false}
              set={(questions) => update({ plan: { ...plan, questions: questions.filter((q) => !isSuggested(q)) }, asks: questions.filter(isSuggested) })}
            />
          </section>
          <div className="actions spread">
            <label className="inline">
              Time to build
              <input maxLength={60} placeholder="For example, 3 weeks" value={estimate} onChange={(e) => update({ estimate: e.target.value })} />
            </label>
            <span className="muted">{project.name} will see all of this</span>
            <button
              type="button"
              className="main"
              disabled={busy || !written.length}
              onClick={() => {
                update({ items });
                tell("client", "Your freelancer wrote down what they understood. Please check it.");
              }}
            >
              Send to client
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** Freelancer: the understanding after it was sent, while the client is reviewing it. */
export const SentUnderstanding = ({ items, estimate }: { items: Item[]; estimate: string }) => (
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
    {estimate.trim() && (
      <li>
        <span className="topic">Time to build</span>
        <p className="text">{estimate.trim()}</p>
      </li>
    )}
  </ul>
);

/** Client: one answer, saved with Enter or the tick. Editing turns the saved answer back into a draft, which still counts if the review is sent. */
function Answer({ item, label, set }: { item: Item; label: string; set: (change: Partial<Item>) => void }) {
  const editing = useRef(false);
  const saved = item.thread.map((n) => n.text).join("\n");
  const draft = item.drafts.client;
  const about = item.text || item.question;
  if (saved)
    return (
      <div className="answer">
        <p>
          <span className="who">You</span>
          {saved}
        </p>
        <button
          type="button"
          aria-label={`Edit your answer: ${about}`}
          onClick={() => {
            editing.current = true;
            set({ thread: [], drafts: { ...item.drafts, client: saved } });
          }}
        >
          <Icon name="edit" /> Edit
        </button>
      </div>
    );
  const save = () => draft.trim() && set({ thread: [{ by: "client", text: draft.trim() }], drafts: { ...item.drafts, client: "" }, verdict: "different" });
  return (
    <form
      className="answer box"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <textarea
        ref={(box) => {
          if (!box || !editing.current) return;
          editing.current = false;
          box.focus();
          box.setSelectionRange(box.value.length, box.value.length);
        }}
        rows={1}
        maxLength={1000}
        aria-label={`${label}: ${about}`}
        placeholder={`${label}. Press Enter to save.`}
        value={draft}
        onChange={(e) => set({ drafts: { ...item.drafts, client: e.target.value } })}
        onKeyDown={submitOnEnter}
      />
      <button className="main send" aria-label="Save answer" disabled={!draft.trim()}>
        <Icon name="check" />
      </button>
    </form>
  );
}

/** What the client decided about one item, shown once the review is sent. */
function decision(item: Item): [kind: string, name: string] {
  const waits = waitsFor(item);
  if (waits) return waits === "client" ? ["to_be_confirmed", "Needs your answer"] : ["answered", "Waiting for freelancer"];
  if (agreedChange(item)) return ["confirmed", "Change agreed"];
  if (item.verdict === "right") return ["confirmed", "That's right"];
  if (item.text) return ["different", "Not quite"];
  return clientWords(item) ? ["confirmed", "Answered"] : ["to_be_confirmed", "Not answered"];
}

/** Client: agree with each point, or say what you want instead. Sent responses are locked until the client chooses to edit them. */
export function ClientReview({ project, update, tell }: { project: Project; update: Update; tell: Tell }) {
  const { reviewed, revision } = project;
  const sent = project.items!;
  const items = revision ?? sent;
  const locked = reviewed && !revision;
  const setItems = (change: (i: Item) => Item) => update({ [revision ? "revision" : "items"]: items.map(change) });
  const set = (id: string, change: Partial<Item>) => setItems((i) => (i.id === id ? { ...i, ...change } : i));
  /** Text typed but not saved still counts, unless the client then agreed with the point. */
  const withDraft = (i: Item): Item =>
    i.drafts.client.trim() && i.verdict !== "right" ? { ...i, verdict: "different", thread: [...i.thread, { by: "client", text: i.drafts.client.trim() }], drafts: { ...i.drafts, client: "" } } : i;
  const undecided = items.map(withDraft).filter((i) => i.text && (!i.verdict || (i.verdict === "different" && !i.thread.some((n) => n.by === "client"))));

  const unanswered = items.map(withDraft).filter((i) => !i.text && !clientWords({ ...i, settled: i.thread.length })).length;
  const waiting = sent.filter((i) => waitsFor(i) === "client").map((i) => i.id);
  const settled = items.filter((i) => !waiting.includes(i.id));
  const groups = [
    { title: "Do you agree with these changes?", items: items.filter((i) => waiting.includes(i.id)) },
    { title: "Is this right?", items: settled.filter((i) => i.from === "freelancer" && i.text) },
    { title: "Please answer these", items: settled.filter((i) => !i.text) },
    { title: "From your message", items: settled.filter((i) => i.from === "client") },
  ].filter((g) => g.items.length);

  /** The freelancer's own wording in the brief was for the old answer, so it goes when the answer changes. */
  const editsWithout = (ids: string[]) => Object.fromEntries(Object.entries(project.edits).filter(([id]) => !ids.includes(id)));
  /** Answers the change the freelancer suggested last. */
  const answer = (item: Item, answer: "yes" | "no") => {
    update({ items: sent.map((i) => (i.id === item.id ? { ...i, thread: i.thread.map((n, at) => (at === i.thread.length - 1 ? { ...n, answer } : n)) } : i)), ...(answer === "yes" && { edits: editsWithout([item.id]) }), ...UNCONFIRMED });
    tell("freelancer", `${project.name} ${answer === "yes" ? "agreed" : "did not agree"} to your change on: ${TOPICS[item.topic].label}.`);
  };

  const result = revision && applyRevision(sent, revision.map(withDraft));
  const send = () => {
    if (result) {
      update({ items: result.items, revision: null, ...UNCONFIRMED, edits: editsWithout(result.changed.filter((i) => !waitsFor(i)).map((i) => i.id)) });
      return tell("freelancer", `${project.name} ${result.changed.some(waitsFor) ? "asked for a change" : "changed their response"} on: ${[...new Set(result.changed.map((i) => TOPICS[i.topic].label))].join(", ")}.`);
    }
    setItems((i) => {
      const done = withDraft(i);
      return { ...done, settled: done.thread.length };
    });
    update({ reviewed: true });
    tell("freelancer", `${project.name} reviewed your understanding. See what you got right.`);
  };

  return (
    <>
      {reviewed && (
        <div className="note row wrap sent" role="status">
          <span>{locked ? (waiting.length ? "Your freelancer suggested a change. Please answer it below." : sent.some(waitsFor) ? "Your changes were sent. Your freelancer will accept them or suggest something else." : isClosed(project.brief) ? "Your responses are in the brief below." : "Your responses were sent. Your freelancer is preparing the brief.") : "You are editing your responses. Your freelancer will be asked to accept what you change."}</span>
          {locked && !isClosed(project.brief) && (
            <button type="button" onClick={() => update({ revision: startRevision(sent) })}>
              <Icon name="edit" /> Edit responses
            </button>
          )}
        </div>
      )}
      {project.estimate.trim() && (
        <p className="note">
          Your freelancer expects this to take <strong>{project.estimate.trim()}</strong>.
        </p>
      )}
      {groups.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h3 className="group">{group.title}</h3>
          <ul className="review">
            {group.items.map((i) => {
              const asked = !i.text;
              const open = asked || i.verdict === "different";
              const [kind, name] = decision(i);
              const original = sent.find((s) => s.id === i.id)!;
              const replies = original.thread.slice(original.settled);
              const notes = locked ? (open ? i.thread : replies) : reviewed ? replies.filter((n) => n.by === "freelancer") : [];
              return (
                <li key={i.id} className={`card ${i.verdict ?? ""}`}>
                  <div className="row">
                    <span className="topic">{TOPICS[i.topic].label}</span>
                    {locked && <span className={`tag ${kind}`}>{name}</span>}
                  </div>
                  {i.question && <p className={asked ? "text" : "muted"}>{i.question}</p>}
                  {i.text && <p className="text">{i.text}</p>}
                  {i.text && !locked && (
                    <div className="choices" role="group" aria-label={`Is this right? ${i.text}`}>
                      <button type="button" aria-pressed={i.verdict === "right"} onClick={() => set(i.id, { verdict: "right" })}>
                        <Icon name="check" /> Yes, that&apos;s right
                      </button>
                      <button type="button" aria-pressed={i.verdict === "different"} onClick={() => set(i.id, { verdict: "different" })}>
                        <Icon name="chat" /> Not quite
                      </button>
                    </div>
                  )}
                  {!locked && open && <Answer item={i} label={asked ? "Your answer" : "What I want instead"} set={(change) => set(i.id, change)} />}
                  <Notes notes={notes} role="client">
                    {waiting.includes(i.id) && (
                      <div className="choices" role="group" aria-label="Do you agree with this change?">
                        <button type="button" className="main" onClick={() => answer(original, "yes")}>
                          <Icon name="check" /> Yes, I agree
                        </button>
                        <button type="button" onClick={() => answer(original, "no")}>
                          <Icon name="close" /> {(i.text || clientWords(original)) && !replies.some((n) => n.by === "client") ? "No, keep my answer" : "No, I don't agree"}
                        </button>
                      </div>
                    )}
                  </Notes>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {!locked && (
        <div className="dock">
          <span role="status">{undecided.length ? `${undecided.length} left to check` : unanswered ? `Points checked, ${unanswered} ${unanswered === 1 ? "question" : "questions"} not answered` : "Everything is done"}{result && !result.changed.length && ". No changes yet"}</span>
          {undecided.some((i) => !i.verdict) && (
            <button type="button" onClick={() => setItems((i) => (i.text && !i.verdict ? { ...i, verdict: "right" } : i))}>
              The rest is right
            </button>
          )}
          {revision && (
            <button type="button" onClick={() => update({ revision: null })}>
              Cancel
            </button>
          )}
          <button type="button" className="main" disabled={undecided.length > 0 || result?.changed.length === 0} onClick={send}>
            {revision ? "Send changes" : "Send review"}
          </button>
        </div>
      )}
    </>
  );
}
