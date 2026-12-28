"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_TEXT, type Answer, type Mode, type Review } from "@/lib/types";
import { BriefPanel } from "./BriefPanel";
import { GAP, post, questionsFor, type Client, type Update } from "./client";
import { CompareCard } from "./CompareCard";
import { GuessCard } from "./GuessCard";
import { Marked, ReviewCard } from "./ReviewCard";
import { Icon } from "./ui";

const EXAMPLES = [
  "Build a website where customers can order food.",
  "Build a modern website quickly.",
  "I need a 5 page website for my gym by 20 January. We will send the photos. Budget is ₹15,000.",
];

type Status = { busy: boolean; error: string };
type Props = { client: Client; status: Status; setStatus: (s: Status) => void; update: Update; remove: () => void; back: () => void };

export function Chat({ client, status, setStatus, update, remove, back }: Props) {
  const [showBrief, setShowBrief] = useState(false);
  const thread = useRef<HTMLDivElement>(null);
  const { review, messages, replies, draft, locked, basic } = client;
  const { busy, error } = status;
  const text = draft.trim();
  const replying = locked;
  const tooShort = !replying && !messages.length && text.length < 10;

  // Bring the newest message to the top, so its answer is read from the start. Do nothing on first opening.
  const turns = `${messages.length}/${replies.length}/${busy}`;
  const seen = useRef(turns);
  useEffect(() => {
    if (seen.current === turns) return;
    seen.current = turns;
    [...(thread.current?.querySelectorAll(".bubble") ?? [])].at(-1)?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [turns]);

  const send = async () => {
    if (!text || busy) return;
    if (tooShort) return setStatus({ busy: false, error: "Paste a little more of the message, at least 10 characters." });
    const all = [...(replying ? replies : messages), text];
    const joined = all.join(GAP);
    if (joined.length > MAX_TEXT) return setStatus({ busy: false, error: `That is ${joined.length - MAX_TEXT} characters too long in total.` });
    setStatus({ busy: true, error: "" });
    try {
      if (replying) {
        const result = await post<{ answers: Answer[]; mode: Mode }>("/api/compare", {
          reply: joined,
          basic,
          questions: questionsFor(client).map((q) => ({ id: q.id, text: q.text, guess: client.guesses[q.id]?.text ?? "" })),
        });
        update({ replies: all, answers: result.answers, compareMode: result.mode, draft: "" });
      } else {
        const next = await post<Review>("/api/review", { message: joined, basic });
        const labels = new Map(review?.points.filter((p) => p.edited).map((p) => [p.id, p.status]));
        const points = next.points.map((p) => (labels.has(p.id) ? { ...p, status: labels.get(p.id)!, edited: true } : p));
        update({ messages: all, review: { ...next, points }, draft: "" });
      }
      setStatus({ busy: false, error: "" });
    } catch (e) {
      setStatus({ busy: false, error: (e as Error).message });
    }
  };

  let offset = 0;
  const placeholder = replying ? `Paste ${replies.length ? "another reply from" : "the reply from"} ${client.name || "the client"}` : review ? `Paste more from ${client.name || "the client"}` : "Paste the client's request";

  return (
    <div className={`workspace ${showBrief && review ? "with-brief" : ""}`}>
      <section className="chat" aria-label={`Chat for ${client.name}`}>
        <header>
          <button type="button" className="icon phone-only" aria-label="Back to clients" onClick={back}>
            <Icon name="back" />
          </button>
          <input className="name" aria-label="Client name" maxLength={60} value={client.name} onChange={(e) => update({ name: e.target.value })} onBlur={() => !client.name.trim() && update({ name: "Unnamed client" })} />
          {review && (
            <button type="button" aria-expanded={showBrief} onClick={() => setShowBrief(!showBrief)}>
              <Icon name="brief" /> Brief
            </button>
          )}
          <button type="button" className="icon" aria-label={`Delete ${client.name}`} onClick={remove}>
            <Icon name="bin" />
          </button>
        </header>

        <div className="scroll">
          <div className="thread" ref={thread}>
            {!messages.length && !busy && (
              <div className="welcome">
                <h1>What did {client.name || "the client"} ask for?</h1>
                <p>Paste their message. You will see what is clear, what is not, and what to ask.</p>
                <ul>
                  {EXAMPLES.map((example) => (
                    <li key={example}>
                      <button type="button" onClick={() => update({ draft: example })}>
                        {example}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {messages.map((message, i) => {
              const start = offset;
              offset += message.length + GAP.length;
              return (
                <div key={i} className="bubble">
                  <span className="sr-only">Client wrote: </span>
                  <Marked text={message} offset={start} points={review?.points ?? []} />
                </div>
              );
            })}
            {busy && !replying && <div className="bubble">{text}</div>}
            {review && !(busy && !replying) && (
              <>
                <div className="answer">
                  <ReviewCard client={client} update={update} />
                </div>
                <div className="answer">
                  <GuessCard client={client} update={update} />
                </div>
              </>
            )}
            {replies.map((reply, i) => (
              <div key={i} className="bubble">
                <span className="sr-only">Client replied: </span>
                {reply}
              </div>
            ))}
            {busy && replying && <div className="bubble">{text}</div>}
            {client.answers.length > 0 && !busy && (
              <div className="answer">
                <CompareCard client={client} update={update} openBrief={() => setShowBrief(true)} />
              </div>
            )}
            <div role="status">{busy && <p className="thinking">{replying ? "Comparing with your guesses…" : "Reading the message…"}</p>}</div>
          </div>
        </div>

        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <div role="alert">{error && <p className="note error">{error}</p>}</div>
          <div className="box">
            <textarea
              rows={1}
              aria-label={placeholder}
              placeholder={placeholder}
              value={busy ? "" : draft}
              disabled={busy}
              onChange={(e) => update({ draft: e.target.value })}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                e.preventDefault();
                send();
              }}
            />
            <div className="row">
              <select aria-label="How to check the text" value={basic ? "basic" : "ai"} disabled={busy} onChange={(e) => update({ basic: e.target.value === "basic" })}>
                <option value="ai">AI review</option>
                <option value="basic">Basic check, no AI</option>
              </select>
              <button className="send" aria-label="Send" disabled={busy || !text}>
                <Icon name="send" />
              </button>
            </div>
          </div>
          <p className="muted">
            {basic ? "Nothing is sent to an AI." : "Text is sent to Google, which may use it to improve its products. Remove names and private details first."}
          </p>
        </form>
      </section>
      {showBrief && review && <BriefPanel client={client} update={update} close={() => setShowBrief(false)} />}
    </div>
  );
}
