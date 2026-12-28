"use client";

import { buildBrief } from "@/lib/brief";
import { score } from "@/lib/understanding";
import { progress, type Project } from "./project";
import { Icon } from "./ui";

export const initials = (name: string) => (name.match(/\b[\p{L}\p{N}]/gu) ?? ["?"]).slice(0, 2).join("").toUpperCase();
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

type Props = { projects: Project[]; search: string; onOpen: (id: string) => void; onAdd: () => void };

/** Freelancer: every client at a glance, with what to do next. */
export function Dashboard({ projects, search, onOpen, onAdd }: Props) {
  if (!projects.length)
    return (
      <div className="welcome">
        <h1>Know what to build before you build it</h1>
        <p>Add a client, read their request, and check what you understood before any work starts.</p>
        <button type="button" className="main" onClick={onAdd}>
          <Icon name="plus" /> Add your first client
        </button>
      </div>
    );

  const find = search.trim().toLowerCase();
  const found = projects.filter((p) => [p.name, ...p.messages, ...(p.items ?? []).map((i) => i.text)].some((text) => text.toLowerCase().includes(find)));
  const color = (p: Project) => `c${(projects.length - projects.indexOf(p)) % 4}`;
  const turns = (who: string) => projects.filter((p) => progress(p).turn === who).length;
  const totals = score(projects.flatMap((p) => (p.reviewed && p.items) || []));
  const unsettled = projects.flatMap((p) => (p.reviewed && p.items ? buildBrief(p.items, p.edits, p.added) : [])).filter((l) => l.label === "to_be_confirmed").length;
  const hour = new Date().getHours();

  return (
    <div className="overview">
      <div>
        <h1>Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, Freelancer</h1>
        <p className="muted">
          You have {plural(projects.length, "client")}. {turns("freelancer") ? `${turns("freelancer")} ${turns("freelancer") === 1 ? "is" : "are"} waiting for you.` : "Nobody is waiting for you."}
        </p>

        {!find && (
          <div className="stats">
            <section className="block yellow">
              <h2>Clients</h2>
              <dl>
                <div>
                  <dd>{turns("freelancer")}</dd>
                  <dt>Your turn</dt>
                </div>
                <div>
                  <dd>{turns("client")}</dd>
                  <dt>Their turn</dt>
                </div>
                <div>
                  <dd>{turns("nobody")}</dd>
                  <dt>Finished</dt>
                </div>
              </dl>
            </section>
            <section className="block pink">
              <h2>What you understood</h2>
              <dl>
                <div>
                  <dd>
                    {totals.right} of {totals.total}
                  </dd>
                  <dt>Right</dt>
                </div>
                <div>
                  <dd>{totals.changed}</dd>
                  <dt>Different</dt>
                </div>
              </dl>
              <progress max={totals.total || 1} value={totals.right} aria-label="Points and questions you got right" />
            </section>
            <section className="block green">
              <h2>Extra time</h2>
              <dl>
                <div>
                  <dd>
                    {totals.hours > 0 && "+"}
                    {plural(totals.hours, "hour")}
                  </dd>
                  <dt>For changes, from your estimates</dt>
                </div>
              </dl>
            </section>
            <section className="block blue">
              <h2>Final briefs</h2>
              <dl>
                <div>
                  <dd>{turns("nobody")}</dd>
                  <dt>Confirmed</dt>
                </div>
                <div>
                  <dd>{unsettled}</dd>
                  <dt>Details to confirm</dt>
                </div>
              </dl>
            </section>
          </div>
        )}

        <h2>{find ? "Search results" : "Client list"}</h2>
        <ul className="clients">
          {found.map((p) => {
            const { done, next } = progress(p);
            const total = p.reviewed && p.items ? score(p.items) : null;
            return (
              <li key={p.id} className="card">
                <div className="row">
                  <span className={`avatar ${color(p)}`} aria-hidden="true">
                    {initials(p.name)}
                  </span>
                  <h3>{p.name}</h3>
                  <span className="tag">{p.alerts.freelancer ? "New" : next}</span>
                </div>
                <p>{p.messages[0] ?? "No request yet"}</p>
                <progress max={4} value={done} aria-label={`${done} of 4 stages`} />
                <div className="row">
                  <span className="muted">
                    {done} of 4 stages{total && `, ${total.right} of ${total.total} right${total.hours ? `, +${plural(total.hours, "hour")}` : ""}`}
                  </span>
                  <button type="button" className="main" aria-label={`Open ${p.name}`} onClick={() => onOpen(p.id)}>
                    Open
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        {!found.length && (
          <p className="note" role="status">
            Nothing matches &quot;{search.trim()}&quot;.
          </p>
        )}
      </div>

      <aside className="next" aria-label="What happens next">
        <button type="button" className="dark" onClick={onAdd}>
          <Icon name="plus" /> Add client
        </button>
        <h2>What happens next</h2>
        <ol>
          {projects.map((p) => {
            const { next, turn } = progress(p);
            return (
              <li key={p.id}>
                <button type="button" className={turn === "freelancer" ? "now" : ""} onClick={() => onOpen(p.id)}>
                  <span className={`avatar ${color(p)}`} aria-hidden="true">
                    {initials(p.name)}
                  </span>
                  <span>
                    <strong>{p.name}</strong>
                    {p.alerts.freelancer ?? next}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </aside>
    </div>
  );
}
