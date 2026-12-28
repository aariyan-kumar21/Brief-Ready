"use client";

import { TOPICS, type Point } from "@/lib/types";
import type { Client, Update } from "./client";
import { Icon } from "./ui";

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

export function ReviewCard({ client, update }: { client: Client; update: Update }) {
  const { points, notice, mode } = client.review!;
  const change = (next: Point[]) => update({ review: { ...client.review!, points: next } });
  const group = (status: Point["status"]) => points.filter((p) => p.status === status);
  const missing = group("missing");
  const remove = (p: Point) => (
    <button type="button" className="icon" disabled={client.locked} aria-label={`Remove ${TOPICS[p.topic].label}: ${p.text}`} onClick={() => change(points.filter((o) => o.id !== p.id))}>
      <Icon name="close" />
    </button>
  );

  return (
    <>
      <p>
        I found <strong>{group("confirmed").length} clear</strong>, <strong>{group("unclear").length} unclear</strong> and <strong>{missing.length} missing</strong> details.
      </p>
      {notice && <p className="note">{notice}</p>}
      <div className="card">
        {(["confirmed", "unclear"] as const).map(
          (status) =>
            group(status).length > 0 && (
              <section key={status}>
                <h3 className={status}>{status === "confirmed" ? "Clear" : "Not clear yet"}</h3>
                <ul className="points">
                  {group(status).map((p) => (
                    <li key={p.id}>
                      <div>
                        <span className="muted">{TOPICS[p.topic].label}</span>
                        <p className="text">{p.text}</p>
                        {p.text !== p.quote && <p className="muted">They wrote: &quot;{p.quote}&quot;</p>}
                        {p.reason && status === "unclear" && <p className="muted">{p.reason}</p>}
                        {p.edited && <p className="muted">Label changed by you</p>}
                      </div>
                      <select
                        className={`badge ${p.status}`}
                        aria-label={`Label for ${p.text}`}
                        disabled={client.locked}
                        value={p.status}
                        onChange={(e) => change(points.map((o) => (o.id === p.id ? { ...o, status: e.target.value as Point["status"], edited: true } : o)))}
                      >
                        <option value="confirmed">Confirmed</option>
                        <option value="unclear">Unclear</option>
                      </select>
                      {remove(p)}
                    </li>
                  ))}
                </ul>
              </section>
            ),
        )}
        {missing.length > 0 && (
          <section>
            <h3 className="missing">Not mentioned</h3>
            <ul className="chips">
              {missing.map((p) => (
                <li key={p.id}>
                  {p.text}
                  {remove(p)}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <p className="muted">
        {mode === "ai" ? "Suggested by AI. Every quote was checked against the message." : "Found by simple rules, without AI."} Please check the labels.
      </p>
    </>
  );
}
