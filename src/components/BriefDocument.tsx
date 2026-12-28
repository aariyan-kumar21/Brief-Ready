"use client";

import type { Label } from "@/lib/brief";
import { sections, type Brief, type Entry } from "@/lib/document";
import { TOPICS, type Role } from "@/lib/types";
import { Icon } from "./ui";

const LABELS: Record<Role, Record<Label, string>> = {
  freelancer: { confirmed: "Confirmed", agreed: "Client agreed", answered: "Client's words", proposed: "Proposed", to_be_confirmed: "Needs answer" },
  client: { confirmed: "You said this", agreed: "You agreed", answered: "Your words", proposed: "Needs your OK", to_be_confirmed: "Still open" },
};

type Props = { name: string; brief: Brief; asked: string; role: Role; onDecide?: (entry: Entry, ok: boolean) => void };

/** The finished brief as people read it. Both sides see the same document. */
export function BriefDocument({ name, brief, asked, role, onDecide }: Props) {
  const label = (e: Entry) => <span className={`tag ${e.label}`}>{LABELS[role][e.label]}</span>;
  return (
    <article className="card document" aria-label={`Project brief for ${name}`}>
      <header>
        <p className="muted">Project brief</p>
        <h3>{name}</h3>
        <p className="muted">
          {new Date(brief.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}, version {brief.version || 1}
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
                  {s.kind === "list" ? r.text : TOPICS[r.topic].label}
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
                      <button type="button" aria-pressed={r.ok === true} onClick={() => onDecide(r, true)}>
                        <Icon name="check" /> Yes, this is okay
                      </button>
                      <button type="button" aria-pressed={r.ok === false} onClick={() => onDecide(r, false)}>
                        <Icon name="close" /> No, not okay
                      </button>
                    </div>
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
