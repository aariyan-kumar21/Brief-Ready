"use client";

import { pickQuestions } from "@/lib/review";
import { TOPICS, type Point } from "@/lib/types";
import type { Project, Update } from "./project";
import { CopyButton, Icon } from "./ui";

/** One of the client's messages, with the quotes behind each point marked. `offset` is where it starts in the full text. */
export function Marked({ text, offset, points }: { text: string; offset: number; points: Point[] }) {
  const placed: { id: string; status: string; from: number; to: number }[] = [];
  const quoted = points.flatMap((p) => (p.quote ? [{ id: p.id, status: p.status, from: p.start! - offset, to: p.start! - offset + p.quote.length }] : []));
  // When quotes overlap, the shortest is the most precise, so it wins.
  for (const q of quoted.sort((a, b) => a.to - a.from - (b.to - b.from)))
    if (q.from >= 0 && q.to <= text.length && !placed.some((o) => q.from < o.to && o.from < q.to)) placed.push(q);
  placed.sort((a, b) => a.from - b.from);
  return (
    <>
      {placed.map((q, i) => (
        <span key={q.id}>
          {text.slice(placed[i - 1]?.to ?? 0, q.from)}
          <mark className={q.status}>{text.slice(q.from, q.to)}</mark>
        </span>
      ))}
      {text.slice(placed.at(-1)?.to ?? 0)}
    </>
  );
}

const GROUPS = [
  { status: "confirmed", title: "Confirmed", empty: "Nothing is clear enough yet." },
  { status: "unclear", title: "Unclear", empty: "Nothing is unclear." },
  { status: "missing", title: "Missing", empty: "Nothing important is missing." },
] as const;

/** What the message settles, leaves unclear and never mentions. Labels can be corrected until the understanding is sent. */
export function Findings({ project, update }: { project: Project; update: Update }) {
  const { points, notice, mode } = project.review!;
  const fixed = !!project.items;
  const change = (next: Point[]) => update({ review: { ...project.review!, points: next } });
  const questions = pickQuestions(points);

  return (
    <>
      {notice && <p className="note">{notice}</p>}
      <div className="columns">
        {GROUPS.map(({ status, title, empty }) => {
          const group = points.filter((p) => p.status === status);
          return (
            <section key={status} className={`block ${status}`} aria-label={title}>
              <header>
                <h3>{title}</h3>
                <span className="count">{group.length}</span>
              </header>
              {!group.length && <p>{empty}</p>}
              <ul>
                {group.map((p) => (
                  <li key={p.id}>
                    <div className="row">
                      <span className="topic">{TOPICS[p.topic].label}</span>
                      {!fixed && (
                        <span className="tools">
                          {p.quote && (
                            <button
                              type="button"
                              className="link"
                              aria-label={`Mark "${p.text}" as ${status === "confirmed" ? "unclear" : "confirmed"}`}
                              onClick={() => change(points.map((o) => (o.id === p.id ? { ...o, status: status === "confirmed" ? "unclear" : "confirmed", edited: true } : o)))}
                            >
                              {status === "confirmed" ? "Unclear?" : "It's clear"}
                            </button>
                          )}
                          <button type="button" className="icon small" aria-label={`Remove ${TOPICS[p.topic].label}: ${p.text}`} onClick={() => change(points.filter((o) => o.id !== p.id))}>
                            <Icon name="close" />
                          </button>
                        </span>
                      )}
                    </div>
                    {status !== "missing" && <p className="text">{p.text}</p>}
                    {p.quote && p.text !== p.quote && <p>&quot;{p.quote}&quot;</p>}
                    {status === "unclear" && p.reason && <p>{p.reason}</p>}
                    {p.edited && <p>Label changed by you</p>}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {questions.length > 0 && !fixed && (
        <div className="row wrap">
          <p className="muted">{mode === "ai" ? "Suggested by AI, with every quote checked. Please check the labels." : "Found by simple rules, without AI. Please check the labels."}</p>
          <CopyButton label={`Copy top ${questions.length} questions`} text={questions.map((q, i) => `${i + 1}. ${q.text}`).join("\n")} />
        </div>
      )}
    </>
  );
}
