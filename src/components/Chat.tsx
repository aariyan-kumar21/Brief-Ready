"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MAX_TEXT, type Review, type Role } from "@/lib/types";
import { BriefStage } from "./BriefStage";
import { CompareStage } from "./CompareStage";
import { GAP, type Project, type Tell, type Update } from "./project";
import { Findings, Marked } from "./RequestStage";
import { Icon, Stage } from "./ui";
import { ClientReview, SentUnderstanding, UnderstandForm } from "./UnderstandStage";

const EXAMPLES = [
  "Build a website where customers can order food.",
  "Build a modern website quickly.",
  "I need a 5 page website for my gym by 20 January. We will send the photos. Budget is ₹15,000.",
];

export type Status = { busy: boolean; error: string };
type Props = { project: Project; role: Role; status: Status; setStatus: (s: Status) => void; update: Update; tell: Tell; switchTo: (role: Role) => void };

async function readRequest(message: string, basic: boolean): Promise<Review> {
  let response: Response;
  try {
    response = await fetch("/api/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, basic }) });
  } catch {
    throw new Error("Could not reach BriefReady. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error ?? "Something went wrong. Please try again.");
  return data;
}

export function Chat({ project, role, status, setStatus, update, tell, switchTo }: Props) {
  const thread = useRef<HTMLDivElement>(null);
  const [viewing, setViewing] = useState(0);
  /** Reading down hides the search bar and client name. Scrolling back shows them. */
  const [reading, setReading] = useState(false);
  const last = useRef<number | null>(null);
  const chat = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  /** Heights of the rows above the chat and of the stage tabs. */
  const size = useRef({ rows: 0, bar: 0 });

  // The chat scrolls underneath the rows and tabs, so they can slide away without moving it.
  useLayoutEffect(() => {
    const box = chat.current!;
    const measure = () => {
      size.current = { rows: box.offsetTop, bar: bar.current?.offsetHeight ?? 0 };
      box.parentElement!.style.setProperty("--rows", `${size.current.rows}px`);
      box.parentElement!.style.setProperty("--bar", `${size.current.bar}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [role, project.messages.length > 0]);
  const { review, messages, items, reviewed, briefOpen, draft, basic } = project;
  const { busy, error } = status;
  const freelancer = role === "freelancer";
  const text = draft.trim();

  // Open at the newest part: the latest message in stage 1, or the start of the latest stage.
  useEffect(() => {
    last.current = null; // This jump is ours, so it does not count as reading.
    const parts = thread.current?.querySelectorAll(items ? "[data-stage]" : ".bubble");
    if (parts?.length) parts[parts.length - 1].scrollIntoView({ block: "start" });
  }, [role, messages.length, !items, reviewed, briefOpen]);

  const analyse = async (all: string[]) => {
    setStatus({ busy: true, error: "" });
    try {
      const next = await readRequest(all.join(GAP), basic);
      const labels = new Map(review?.points.filter((p) => p.edited).map((p) => [p.id, p.status]));
      update({ review: { ...next, points: next.points.map((p) => (labels.has(p.id) ? { ...p, status: labels.get(p.id)!, edited: true } : p)) } });
      setStatus({ busy: false, error: "" });
    } catch (e) {
      setStatus({ busy: false, error: (e as Error).message });
    }
  };

  const send = () => {
    if (!text || busy) return;
    const all = [...messages, text];
    const length = all.join(GAP).length;
    if (length < 10) return setStatus({ busy: false, error: "Write a little more, at least 10 characters." });
    if (length > MAX_TEXT) return setStatus({ busy: false, error: `That is ${length - MAX_TEXT} characters too long in total.` });
    update({ messages: all, draft: "" });
    if (!freelancer) tell("freelancer", `${project.name} ${messages.length ? "added to the request" : "sent a new request"}.`);
    analyse(all);
  };

  const unread = messages.length > 0 && review?.message !== messages.join(GAP);
  /** The furthest stage the freelancer can see. */
  const reached = !review || unread ? 1 : !items || !reviewed ? 2 : briefOpen ? 4 : 3;
  /** Highlights the tab of the stage being read. The end of the page always counts as the last stage. */
  const follow = ({ currentTarget: box }: React.UIEvent<HTMLElement>) => {
    const line = box.getBoundingClientRect().top + size.current.rows + size.current.bar + 60;
    const passed = [...box.querySelectorAll("[data-stage]")].filter((s) => s.getBoundingClientRect().top < line).length;
    const end = box.scrollTop + box.clientHeight >= box.scrollHeight - 2;
    setViewing(end ? reached - 1 : Math.max(passed - 1, 0));

    const moved = last.current === null ? 0 : box.scrollTop - last.current;
    if (last.current !== null && Math.abs(moved) < 8) return;
    last.current = box.scrollTop;
    // Near the top the rows stay, because there is nothing behind them yet.
    setReading(moved > 0 && box.scrollTop > size.current.rows);
  };
  const jump = (i: number) => {
    const stage = thread.current?.querySelectorAll<HTMLElement>("[data-stage]")[i];
    const box = thread.current?.parentElement;
    if (!stage || !box) return;
    const { rows, bar } = size.current;
    const down = Math.min(stage.offsetTop - bar - 16, box.scrollHeight - box.clientHeight);
    box.scrollTop = down > box.scrollTop && down > rows ? down : stage.offsetTop - bar - rows;
  };
  let offset = 0;

  return (
    <div ref={chat} className={`chat ${freelancer && reading ? "reading" : ""}`}>
      {freelancer && messages.length > 0 && (
        <div className="bar" ref={bar}>
          <div className="tabs" role="group" aria-label="Go to a stage">
            {["Request", "Understanding", "Comparison", "Brief"].map((name, i) => (
              <button
                key={name}
                type="button"
                disabled={i >= reached}
                aria-current={i === Math.min(viewing, reached - 1) ? "step" : undefined}
                onClick={() => jump(i)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="scroll" onScroll={follow}>
        <div className="thread" ref={thread}>
          {!messages.length && (
            <div className="welcome">
              <h2>{freelancer ? `Nothing from ${project.name} yet` : "What do you want to build?"}</h2>
              <p>{freelancer ? "Their request will appear here. You can also paste a message they sent you somewhere else." : "Describe it in your own words. Your freelancer will check what they understood with you."}</p>
              {freelancer ? (
                <button type="button" className="main" onClick={() => switchTo("client")}>
                  Open the client side
                </button>
              ) : (
                <ul>
                  {EXAMPLES.map((example, i) => (
                    <li key={example} className={["confirmed", "unclear", "missing"][i]}>
                      <button type="button" onClick={() => update({ draft: example })}>
                        {example}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {messages.length > 0 && (
            <Stage title={freelancer ? "Stage 1: What they asked for" : "Stage 1: Your request"}>{null}</Stage>
          )}
          {messages.map((message, i) => {
            const start = offset;
            offset += message.length + GAP.length;
            return (
              <div key={i} className={`bubble ${freelancer ? "" : "mine"}`}>
                <span className="who">{freelancer ? project.name : "You"}</span>
                {freelancer ? <Marked text={message} offset={start} points={review?.points ?? []} /> : message}
              </div>
            );
          })}

          {freelancer && busy && <p role="status">Reading the message…</p>}
          {freelancer && unread && !busy && (
            <div className="note row wrap" role="alert">
              <span>{error || "This request has not been checked yet."}</span>
              <button type="button" onClick={() => analyse(messages)}>
                Check it now
              </button>
            </div>
          )}
          {freelancer && review && !unread && <Findings project={project} update={update} />}
          {!freelancer && messages.length > 0 && !items && (
            <p className="note" role="status">
              Sent to your freelancer. They will write down what they understood, and you can check it here.
            </p>
          )}

          {freelancer && review && !unread && !items && (
            <Stage title="Stage 2: What you understood">
              <UnderstandForm project={project} update={update} tell={tell} />
            </Stage>
          )}
          {items && (
            <Stage title={freelancer ? "Stage 2: What you understood" : "Stage 2: Is this what you want?"}>
              {freelancer ? <SentUnderstanding items={items} /> : <ClientReview project={project} update={update} tell={tell} />}
              {freelancer && !reviewed && (
                <div className="note row wrap" role="status">
                  <span>Sent. Waiting for {project.name} to review it.</span>
                  <button type="button" onClick={() => switchTo("client")}>
                    Open the client side
                  </button>
                </div>
              )}
            </Stage>
          )}
          {freelancer && items && reviewed && (
            <Stage title="Stage 3: Understood and wanted">
              <CompareStage project={project} update={update} tell={tell} />
            </Stage>
          )}
          {freelancer && items && briefOpen && (
            <Stage title="Stage 4: Final brief">
              <BriefStage project={project} update={update} />
            </Stage>
          )}
        </div>
      </div>

      {!items && (!freelancer || !messages.length) && (
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <div role="alert">{error && !unread && <p className="note error">{error}</p>}</div>
          <div className="box">
            <textarea
              rows={1}
              aria-label="Request"
              placeholder={freelancer ? `Paste a message from ${project.name}` : messages.length ? "Add something else" : "I want a website for…"}
              value={draft}
              onChange={(e) => update({ draft: e.target.value })}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                e.preventDefault();
                send();
              }}
            />
            <button className="main send" aria-label="Send" disabled={busy || !text}>
              <Icon name="send" />
            </button>
          </div>
          <label className="privacy">
            <input type="checkbox" checked={!basic} onChange={(e) => update({ basic: !e.target.checked })} />
            <span>Check with Google AI. Google may use the text to improve its products, so leave out private details.</span>
          </label>
        </form>
      )}
    </div>
  );
}
