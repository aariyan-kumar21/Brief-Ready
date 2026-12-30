"use client";

import type { Label } from "@/lib/brief";
import { sections, type Brief, type Entry } from "@/lib/document";
import { TOPICS, type Role } from "@/lib/types";
import { Icon, submitOnEnter } from "./ui";

const LABELS: Record<Role, Record<Label, string>> = {
  freelancer: { confirmed: "Confirmed", agreed: "Client agreed", answered: "Client's words", proposed: "Proposed", to_be_confirmed: "Needs answer" },
  client: { confirmed: "You said this", agreed: "You agreed", answered: "Your words", proposed: "Needs your OK", to_be_confirmed: "Still open" },
};

type Props = { name: string; brief: Brief; asked: string; role: Role; onDecide?: (entry: Entry, answer: Pick<Entry, "ok" | "reply">) => void; onSend?: () => void };

/** Opens the browser's print window, which saves the brief as a PDF. The print styles hide everything else on the page. */
function downloadPdf(name: string, version: number) {
  const title = document.title;
  addEventListener("afterprint", () => (document.title = title), { once: true });
  document.title = `${name} - project brief v${version}`; // browsers use the title as the file name
  print();
}

/** The finished brief as people read it. Both sides see the same document. */
export function BriefDocument({ name, brief, asked, role, onDecide, onSend }: Props) {
  const label = (e: Entry) => <span className={`tag ${e.label}`}>{LABELS[role][e.label]}</span>;
  const version = brief.version || 1;
  return (
    <article className="card document" aria-label={`Project brief for ${name}`}>
      <header>
        <div className="row">
          <p className="muted">Project brief</p>
          <button type="button" className="pdf" title="Choose Save as PDF in the window that opens" onClick={() => downloadPdf(name, version)}>
            Download PDF
          </button>
        </div>
        <h3>{name}</h3>
        <p className="muted">
          {new Date(brief.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}, version {version}, {brief.status === "confirmed" ? "confirmed by the client" : "not confirmed yet"}
        </p>
      </header>
      {brief.overview ? (
        <p className="lead">{brief.overview}</p>
      ) : (
        <div>
          <p className="muted">What the client asked for</p>
          <blockquote>{asked}</blockquote>
        </div>
      )}
      {sections(brief).map((s, i) => (
        <section key={s.title} aria-label={s.title}>
          <h4>
            {i + 1}. {s.title}
          </h4>
          {s.facts && (
            <dl className="facts">
              {s.facts.map((f) => (
                <div key={f.name}>
                  <dt>{f.name}</dt>
                  <dd>{f.text}</dd>
                </div>
              ))}
            </dl>
          )}
          {s.kind === "table" && (
            <table className={s.title === "Deliverables checklist" ? "todo" : ""}>
              <thead>
                <tr>
                  <th scope="col">Part</th>
                  <th scope="col">What was agreed</th>
                  <th scope="col">Where it comes from</th>
                </tr>
              </thead>
              <tbody>
                {s.rows.map((r) => (
                  <tr key={r.id}>
                    <td>{TOPICS[r.topic].label}</td>
                    <td>
                      {/* Without a summary, an answer such as "you can buy it" needs its question. */}
                      {r.question && r.text === r.original && <span className="muted">{r.question}</span>} {r.text}
                    </td>
                    <td>{label(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {(s.kind === "list" || s.kind === "open") && (
            <ul className="bullets">
              {s.rows.map((r) => (
                <li key={r.id}>
                  {s.kind === "list" ? r.text : `${TOPICS[r.topic].label}${r.about ? `: ${r.about}` : ""}`}
                  {s.kind === "open" && r.quote && <span className="muted"> ({role === "client" ? "you" : "they"} said: &quot;{r.quote}&quot;)</span>}
                </li>
              ))}
            </ul>
          )}
          {s.kind === "changes" && (
            <ul className="review">
              {s.rows.map((r) => (
                <li key={r.id} className={`card ${r.ok === undefined ? "" : r.ok ? "right" : "different"}`}>
                  <div className="row">
                    <span className="topic">{TOPICS[r.topic].label}</span>
                    {r.ok === undefined ? label(r) : <span className={`tag ${r.ok ? "agreed" : "different"}`}>{r.ok ? "Accepted" : "Not accepted"}</span>}
                  </div>
                  <p className="text">{r.text}</p>
                  {r.before && <p className="muted">Before: {r.before}</p>}
                  {onDecide && (
                    <div className="choices" role="group" aria-label={`Is this change okay? ${r.text}`}>
                      <button type="button" aria-pressed={r.ok === true} onClick={() => onDecide(r, { ok: true })}>
                        <Icon name="check" /> Yes, this is okay
                      </button>
                      <button type="button" aria-pressed={r.ok === false} onClick={() => {
                          onDecide(r, { ok: false });
                          requestAnimationFrame(() => document.getElementById(`reply-${r.id}`)?.focus());
                        }}
                      >
                        <Icon name="close" /> No, request change
                      </button>
                    </div>
                  )}
                  {onDecide && r.ok === false && (
                    <form
                      className="reply"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (r.reply?.trim()) onSend?.();
                      }}
                    >
                      <label htmlFor={`reply-${r.id}`}>What would you like instead?</label>
                      <textarea id={`reply-${r.id}`} rows={2} maxLength={1000} placeholder="For example, only on the contact page" value={r.reply ?? ""} onChange={(e) => onDecide(r, { reply: e.target.value })} onKeyDown={submitOnEnter} />
                      <div className="actions">
                        <button className="main" disabled={!r.reply?.trim()}>
                          Send request
                        </button>
                      </div>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </article>
  );
}
