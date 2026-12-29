"use client";

import { useState } from "react";
import { buildBrief, TBC } from "@/lib/brief";
import { confirmBrief, documentText, makeBrief, type Brief, type Summary } from "@/lib/document";
import { MAX_TEXT, TOPICS, TOPIC_KEYS, type Topic } from "@/lib/types";
import { BriefDocument } from "./BriefDocument";
import { post } from "./post";
import { GAP, type Project, type Tell, type Update } from "./project";
import { Badge, CopyButton, Icon, submitOnEnter } from "./ui";

type Props = { project: Project; update: Update; tell: Tell };

/** Freelancer: check the details, turn them into a brief, then send it to the client. */
export function BriefStage({ project, update, tell }: Props) {
  const { brief, items, edits, added } = project;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const create = async (spellOut: boolean) => {
    const lines = buildBrief(items!, edits, added);
    const known = lines.filter((l) => l.label !== "to_be_confirmed");
    let summary: Summary = { overview: "", texts: {}, mode: "basic" };
    setError("");
    if (!spellOut && known.length) {
      setBusy(true);
      try {
        summary = await post<Summary>("/api/brief", { lines: known });
      } catch (e) {
        setBusy(false);
        return setError((e as Error).message);
      }
      setBusy(false);
    }
    update({ spellOut, brief: makeBrief(lines, buildBrief(items!, {}, []), summary, project.estimate, brief) });
  };
  const waiting = busy && (
    <p className="note" role="status">
      Writing the brief. This can take up to half a minute.
    </p>
  );
  const problem = error && (
    <p className="note error" role="alert">
      {error}
    </p>
  );

  if (!brief || brief.status === "editing" || brief.status === "changes")
    return (
      <>
        {brief?.status === "changes" && (
          <div className="note unclear" role="status">
            <strong>{project.name} asked for changes.</strong>
            {brief.entries
              .filter((e) => e.ok === false)
              .map((e) => (
                <dl key={e.id} className="asked">
                  <div>
                    <dt>Not accepted ({TOPICS[e.topic].label})</dt>
                    <dd>{e.text}</dd>
                  </div>
                  {e.reply?.trim() && (
                    <div>
                      <dt>They want</dt>
                      <dd>{e.reply.trim()}</dd>
                    </div>
                  )}
                </dl>
              ))}
            {brief.request && (
              <dl className="asked">
                <div>
                  <dt>{brief.entries.some((e) => e.ok === false) ? "They also wrote" : "They want"}</dt>
                  <dd>{brief.request}</dd>
                </div>
              </dl>
            )}
            <p>Next: change the details below, then create the brief and send it again.</p>
          </div>
        )}
        <div inert={busy}>
          <Details project={project} update={update} />
        </div>
        <form
          className="card create"
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) create(project.basic || project.spellOut);
          }}
        >
          <h3>How should the brief be written?</h3>
          <div className="options">
            <label>
              <input type="radio" name="style" disabled={project.basic} checked={!project.basic && !project.spellOut} onChange={() => update({ spellOut: false })} />
              <span>
                <strong>Summarise it</strong>
                {project.basic ? "Not available, because this request is handled without AI." : "AI (Google, with Groq as a backup) writes a short overview and tidies each line. Google may use the text to improve its products."}
              </span>
            </label>
            <label>
              <input type="radio" name="style" checked={project.basic || project.spellOut} onChange={() => update({ spellOut: true })} />
              <span>
                <strong>Spell out everything</strong>
                Every detail stays exactly as it is written above, without AI.
              </span>
            </label>
          </div>
          {waiting}
          {problem}
          <div className="actions">
            <button className="main" disabled={busy}>
              {busy ? "Creating, please wait…" : "Create brief"}
            </button>
          </div>
        </form>
      </>
    );

  const asked = project.messages.join(GAP);
  const set = (change: Partial<Brief>) => update({ brief: { ...brief, ...change } });
  const proposed = brief.entries.filter((e) => e.label === "proposed").length;
  const copy = <CopyButton label="Copy brief" text={documentText(project.name, brief, asked)} />;
  return (
    <>
      {brief.status === "confirmed" ? (
        <div className="note done" role="status">
          <h3>
            <Icon name="check" /> You can start the project
          </h3>
          <p>{project.name} confirmed this brief. Build what it says, and ask first about anything that is not in it.</p>
        </div>
      ) : (
        <div className="note row wrap" role="status">
          <span>{brief.status === "sent" ? `Sent. Waiting for ${project.name} to confirm it or ask for changes.` : `This is a preview. ${project.name} has not seen it yet.`}</span>
          {brief.status === "draft" && !project.basic && (
            <button type="button" disabled={busy} onClick={() => create(!project.spellOut)}>
              {busy ? "Please wait…" : project.spellOut ? "Summarise it" : "Spell out everything"}
            </button>
          )}
        </div>
      )}
      {brief.notice && brief.status === "draft" && <p className="note">{brief.notice}</p>}
      {waiting}
      {problem}
      <BriefDocument name={project.name} brief={brief} asked={asked} role="freelancer" />
      <div className="actions spread">
        <p className="muted">
          {brief.status === "draft" && (proposed ? `${project.name} will be asked about ${proposed} ${proposed === 1 ? "change" : "changes"}.` : "Read it once more before you send it.")}
        </p>
        {brief.status !== "confirmed" && (
          <button type="button" disabled={busy} onClick={() => set({ status: "editing" })}>
            <Icon name="edit" /> {brief.status === "sent" ? "Take it back and edit" : "Edit details"}
          </button>
        )}
        {copy}
        {brief.status === "draft" && (
          <button
            type="button"
            className="main"
            disabled={busy}
            onClick={() => {
              set({ status: "sent", version: brief.version + 1, date: new Date().toISOString() });
              tell("client", "Your project brief is ready. Please check it and confirm.");
            }}
          >
            Confirm and send to client
          </button>
        )}
      </div>
    </>
  );
}

/** Client: read the brief, answer the proposed changes, then confirm it or ask for changes. */
export function ClientBrief({ project, update, tell }: Props) {
  const brief = project.brief!;
  const [asking, setAsking] = useState(false);
  const [request, setRequest] = useState("");
  if (brief.status !== "sent" && brief.status !== "confirmed")
    return (
      <div className="note" role="status">
        <p>{brief.status === "changes" ? "Your changes were sent. Your freelancer is updating the brief." : "Your freelancer is updating the brief. You will see the new version here."}</p>
        {brief.status === "changes" &&
          [...brief.entries.map((e) => (e.ok === false && e.reply) || ""), brief.request].filter((text) => text.trim()).map((text, i) => (
            <p key={i} className="muted">
              You wrote: &quot;{text.trim()}&quot;
            </p>
          ))}
      </div>
    );

  const set = (change: Partial<Brief>) => update({ brief: { ...brief, ...change } });
  const changes = brief.entries.filter((e) => e.label === "proposed");
  const open = changes.filter((e) => e.ok === undefined).length;
  const refused = changes.filter((e) => e.ok === false).length;
  const send = () => {
    if (!request.trim() && !refused) return;
    set({ status: "changes", request: request.trim() });
    tell("freelancer", `${project.name} asked for changes to the brief.`);
  };

  return (
    <>
      {brief.status === "confirmed" ? (
        <div className="note done" role="status">
          <h3>
            <Icon name="check" /> You confirmed this brief
          </h3>
          <p>Your freelancer can start the project now.</p>
        </div>
      ) : (
        <p className="note">This is what your freelancer will build. Read it, then confirm it or ask for changes.</p>
      )}
      <BriefDocument
        name={project.name}
        brief={brief}
        asked={project.messages.join(GAP)}
        role="client"
        onDecide={brief.status === "sent" ? (entry, answer) => set({ entries: brief.entries.map((e) => (e.id === entry.id ? { ...e, ...answer } : e)) }) : undefined}
        onSend={send}
      />
      {brief.status === "sent" && asking && (
        <form
          className="card create"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <h3>What should change?</h3>
          <textarea autoFocus rows={3} maxLength={1000} aria-label="What should change?" placeholder="For example, I also need a page for events." value={request} onChange={(e) => setRequest(e.target.value)} onKeyDown={submitOnEnter} />
          <div className="actions">
            <button type="button" onClick={() => setAsking(false)}>
              Cancel
            </button>
            <button className="main" disabled={!request.trim() && !refused}>
              Send request
            </button>
          </div>
        </form>
      )}
      {brief.status === "sent" && !asking && (
        <div className="dock">
          <span role="status">
            {open ? `${open} ${open === 1 ? "change" : "changes"} to answer in the brief` : refused ? "Write what you want instead, then send your request" : "Ready to confirm"}
          </span>
          <button type="button" onClick={() => setAsking(true)}>
            Request changes
          </button>
          <button
            type="button"
            className="main"
            disabled={open + refused > 0}
            onClick={() => {
              update({ brief: confirmBrief(brief) });
              tell("freelancer", `${project.name} confirmed the brief. You can start the project.`);
            }}
          >
            Confirm the brief
          </button>
        </div>
      )}
    </>
  );
}

/** Every detail of the brief, to correct or add to before it is written. */
function Details({ project, update }: { project: Project; update: Update }) {
  const { edits, added } = project;
  const lines = buildBrief(project.items!, edits, added);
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
          <p>Anything you change or add is marked Proposed, and the client is asked if it is okay.</p>
          {project.estimate.trim() && <p>Time to build: {project.estimate.trim()} (your estimate)</p>}
        </div>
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
      <form className="add last" onSubmit={add}>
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
    </div>
  );
}
