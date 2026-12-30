"use client";

import { useState } from "react";
import { applyReply, replyMessage } from "@/lib/reply";
import { MAX_TEXT, TOPICS, type Reply } from "@/lib/types";
import { post } from "./post";
import type { Project, Update } from "./project";
import { Marked } from "./RequestStage";
import { CopyButton, Icon } from "./ui";

/** Freelancer: for a client who answers in WhatsApp or email. Copy the list, paste the reply, check what was matched. */
export function PasteReply({ project, update, openClient }: { project: Project; update: Update; openClient: () => void }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Reply | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const asked = project.items!.filter((i) => i.from === "freelancer");
  const basic = project.basic || project.planBasic;
  const reply = text.trim();

  const read = async () => {
    setBusy(true);
    setError("");
    try {
      setResult(await post<Reply>("/api/reply", { reply, items: asked.map(({ id, text, question }) => ({ id, text, question })), basic }));
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };

  return (
    <div className="card check">
      <div className="row wrap">
        <div>
          <h3>Waiting for {project.name}</h3>
          <p className="muted">They can answer on the client side, or you can send them the list and paste their reply here.</p>
        </div>
        <div className="choices">
          <CopyButton label="Copy the list" text={replyMessage(asked, project.estimate)} />
          <button type="button" onClick={openClient}>
            Open the client side
          </button>
        </div>
      </div>
      <form
        className="reply"
        onSubmit={(e) => {
          e.preventDefault();
          read();
        }}
      >
        <textarea rows={4} maxLength={MAX_TEXT} aria-label={`Reply from ${project.name}`} placeholder={`Paste the reply from ${project.name}`} value={text} onChange={(e) => (setText(e.target.value), setResult(null))} />
        {error && (
          <p className="note error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          {project.basic ? (
            <p className="muted">This project does not use AI, so each answer must start with its number.</p>
          ) : (
            <label className="privacy">
              <input type="checkbox" checked={!basic} onChange={(e) => (update({ planBasic: !e.target.checked }), setResult(null))} />
              <span>Use AI (Google, with Groq as a backup). Without it, each answer must start with its number.</span>
            </label>
          )}
          <button className={result ? "" : "main"} disabled={busy || !reply}>
            {busy ? "Reading, please wait…" : "Read the reply"}
          </button>
        </div>
      </form>
      <div role="status" className="sr-only">
        {result && `${result.answers.length} of ${asked.length} answered`}
      </div>
      {result && (
        <section aria-label="What the reply answers">
          <h4>
            {result.answers.length} of {asked.length} answered. Check this before you use it
          </h4>
          {result.notice && <p className="note">{result.notice}</p>}
          <p className="bubble">
            <span className="who">{project.name}</span>
            <Marked text={result.reply} offset={0} points={result.answers.map((a) => ({ ...a, topic: "features", text: "", question: "", status: "confirmed" }))} />
          </p>
          <ul className="plain">
            {asked.map((i) => {
              const answer = result.answers.find((a) => a.id === i.id);
              return (
                <li key={i.id}>
                  <div className="row">
                    <span className="topic">{TOPICS[i.topic].label}</span>
                    <span className={`tag ${!answer ? "to_be_confirmed" : answer.right ? "confirmed" : i.text ? "different" : "answered"}`}>{!answer ? "Not answered" : answer.right ? "That's right" : i.text ? "Not quite" : "Answered"}</span>
                  </div>
                  <p className="muted">{i.text || i.question}</p>
                  {answer && (
                    <div className="row">
                      <p className="text">&quot;{answer.quote}&quot;</p>
                      <button type="button" className="icon small" aria-label={`Remove this answer: ${i.text || i.question}`} onClick={() => setResult({ ...result, answers: result.answers.filter((a) => a !== answer) })}>
                        <Icon name="close" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="actions spread">
            <p className="muted">Only their own words are used. Anything not answered stays open.</p>
            <button type="button" className="main" disabled={!result.answers.length} onClick={() => update({ items: applyReply(project.items!, result.answers), reviewed: true })}>
              Use these answers
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
