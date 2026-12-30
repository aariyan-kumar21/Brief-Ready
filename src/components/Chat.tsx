"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { findKind, keepFitting } from "@/lib/checklists";
import { MAX_TEXT, type Review, type Role } from "@/lib/types";
import { BriefStage, ClientBrief } from "./BriefStage";
import { ClientOverview } from "./ClientOverview";
import { CompareStage } from "./CompareStage";
import { post } from "./post";
import { CLIENT_STAGES, GAP, STAGES, type Project, type Tell, type Update } from "./project";
import { PasteReply } from "./PasteReply";
import { Findings, Marked } from "./RequestStage";
import { Icon, Stage } from "./ui";
import { ClientReview, SentUnderstanding, UnderstandForm } from "./UnderstandStage";

/** What a new client can expect, in the colours of the stages. */
const STEPS = [
  { title: "You describe it", text: "Use your own words. It does not have to be complete." },
  { title: "You check it", text: "Your freelancer shows what they understood. You correct it." },
  { title: "You confirm the brief", text: "Work starts only after you both agree." },
];

const EXAMPLES = [
  "Build a website where customers can order food.",
  "Build a modern website quickly.",
  "I need a 5 page website for my gym by 20 January. We will send the photos. Budget is ₹15,000.",
];

export type Status = { busy: boolean; error: string };
type Props = { project: Project; role: Role; status: Status; setStatus: (s: Status) => void; update: Update; tell: Tell; switchTo: (role: Role) => void };

export function Chat({ project, role, status, setStatus, update, tell, switchTo }: Props) {
  const thread = useRef<HTMLDivElement>(null);
  /** The stage being read. On the client side, -1 is the overview above the stages. */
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
    if (!freelancer) {
      if (project.revision) return jump(1);
      setViewing(-1);
      setReading(false);
      thread.current?.parentElement?.scrollTo(0, 0); // The overview says what to do next.
      return;
    }
    const parts = thread.current?.querySelectorAll(items ? "[data-stage]" : ".bubble");
    if (parts?.length) parts[parts.length - 1].scrollIntoView({ block: "start" });
  }, [role, messages.length, !items, reviewed, !project.revision, briefOpen, project.brief?.status]);

  const analyse = async (all: string[]) => {
    setStatus({ busy: true, error: "" });
    try {
      const next = await post<Review>("/api/review", { message: all.join(GAP), basic });
      const labels = new Map(review?.points.filter((p) => p.edited).map((p) => [p.id, p.status]));
      update({ review: { ...next, points: next.points.map((p) => (labels.has(p.id) ? { ...p, status: labels.get(p.id)!, edited: true } : p)) }, asks: keepFitting(project.asks, next.message, project.kind ?? findKind(next.message)) });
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
  /** The furthest stage this side can see. */
  const reached = !freelancer ? (!items ? 1 : project.brief?.version ? 3 : 2) : !review || unread ? 1 : !items || !reviewed ? 2 : briefOpen ? 4 : 3;
  /** Highlights the tab of the stage being read. The end of the page always counts as the last stage. */
  const follow = ({ currentTarget: box }: React.UIEvent<HTMLElement>) => {
    const line = box.getBoundingClientRect().top + size.current.rows + size.current.bar + 60;
    const passed = [...box.querySelectorAll("[data-stage]")].filter((s) => s.getBoundingClientRect().top < line).length;
    const end = box.scrollTop + box.clientHeight >= box.scrollHeight - 2;
    setViewing(end ? reached - 1 : Math.max(passed - 1, freelancer ? 0 : -1));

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
    const hide = down > box.scrollTop && down > rows;
    box.scrollTop = hide ? down : stage.offsetTop - bar - rows;
    last.current = box.scrollTop;
    setReading(hide);
  };
  let offset = 0;

  return (
    <div ref={chat} className={`chat ${reading ? "reading" : ""}`}>
      {messages.length > 0 && (
        <div className="bar" ref={bar}>
          <div className="tabs" role="group" aria-label="Go to a stage">
            {(freelancer ? STAGES : CLIENT_STAGES).map((name, i) => (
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
                <>
                  <ol className="steps">
                    {STEPS.map(({ title, text }, i) => (
                      <li key={title}>
                        <span aria-hidden="true">{i + 1}</span>
                        <strong>{title}</strong>
                        <p>{text}</p>
                      </li>
                    ))}
                  </ol>
                  <h3>Or start with an example</h3>
                  <ul>
                    {EXAMPLES.map((example) => (
                      <li key={example}>
                        <button type="button" onClick={() => update({ draft: example })}>
                          {example}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}

          {!freelancer && messages.length > 0 && <ClientOverview project={project} onGo={jump} />}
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

          {freelancer && review && !unread && !items && (
            <Stage title="Stage 2: What you understood">
              <UnderstandForm project={project} update={update} tell={tell} />
            </Stage>
          )}
          {items && (
            <Stage title={freelancer ? "Stage 2: What you understood" : "Stage 2: Is this what you want?"}>
              {freelancer ? <SentUnderstanding items={items} estimate={project.estimate} /> : <ClientReview project={project} update={update} tell={tell} />}
              {freelancer && !reviewed && (
                <PasteReply project={project} update={update} openClient={() => switchTo("client")} />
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
              <BriefStage project={project} update={update} tell={tell} />
            </Stage>
          )}
          {!freelancer && !!project.brief?.version && (
            <Stage title="Stage 3: Your project brief">
              <ClientBrief project={project} update={update} tell={tell} />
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
            <span>Check with AI (Google, with Groq as a backup). Google may use the text to improve its products, so leave out private details.</span>
          </label>
        </form>
      )}
    </div>
  );
}
