"use client";

import { buildBrief } from "@/lib/brief";
import { readTime, totalTime } from "@/lib/time";
import { score } from "@/lib/understanding";
import { Clock, Curious, Paper, Person } from "./Drawings";
import { progress, STAGES, stageOf, type Project } from "./project";
import { Icon } from "./ui";

export const initials = (name: string) => (name.match(/\b[\p{L}\p{N}]/gu) ?? ["?"]).slice(0, 2).join("").toUpperCase();
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

type Props = { projects: Project[]; search: string; onOpen: (id: string) => void; onAdd: () => void };

const Figure = ({ value, name }: { value: string | number; name: string }) => (
  <div>
    <dd>{value}</dd>
    <dt>{name}</dt>
  </div>
);

/** Freelancer: every client and the stage they are in, then the totals. */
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
  const reviewed = projects.filter((p) => p.reviewed && p.items);
  const totals = score(reviewed.flatMap((p) => p.items!));
  const unsettled = reviewed.flatMap((p) => buildBrief(p.items!, p.edits, p.added)).filter((l) => l.label === "to_be_confirmed").length;
  const finalized = projects.filter((p) => p.brief?.status === "confirmed").length;
  const timed = projects.filter((p) => readTime(p.estimate));
  const untimed = projects.length - timed.length;
  const changes = totals.hours ? `${plural(totals.hours, "hour")} for changes` : "";
  const hour = new Date().getHours();

  return (
    <div className="overview">
      <h1>Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, Freelancer</h1>
      <p className="muted">
        You have {plural(projects.length, "client")}. {turns("freelancer") ? `${turns("freelancer")} ${turns("freelancer") === 1 ? "is" : "are"} waiting for you.` : "Nobody is waiting for you."}
      </p>

      <h2>{find ? "Search results" : "Your clients"}</h2>
      <ul className="clients">
        {found.map((p) => {
          const { next, turn } = progress(p);
          const stage = stageOf(p);
          const finished = turn === "nobody";
          const total = p.reviewed && p.items ? score(p.items) : null;
          const time = readTime(p.estimate) ? totalTime([p.estimate], total?.hours) : total?.hours ? `+${plural(total.hours, "hour")}` : "";
          return (
            <li key={p.id} className="card">
              <div className="row">
                <span className={`avatar ${color(p)}`} aria-hidden="true">
                  {initials(p.name)}
                </span>
                <h3>{p.name}</h3>
                <span className={`tag ${turn === "freelancer" ? "now" : ""}`}>{p.alerts.freelancer ? "New" : next}</span>
              </div>
              <p>{p.messages[0] ?? "No request yet"}</p>
              <ol className="track" aria-label="Stages">
                {STAGES.map((name, i) => {
                  const state = finished || i + 1 < stage ? "done" : i + 1 === stage ? "here" : "";
                  return (
                    <li key={name} className={state} aria-current={state === "here" ? "step" : undefined}>
                      <span aria-hidden="true">{state === "done" ? <Icon name="check" /> : i + 1}</span>
                      {name}
                      {state === "done" && <span className="sr-only"> done</span>}
                    </li>
                  );
                })}
              </ol>
              <div className="row">
                <span className="muted">{[finished ? "All stages done" : `Stage ${stage} of 4`, total && `${total.right} of ${total.total} right`, time].filter(Boolean).join(", ")}</span>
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

      {!find && (
        <div className="stats">
          <section className="block clients-box">
            <h2>Clients</h2>
            <Person />
            <dl>
              <Figure value={projects.filter((p) => p.messages.length).length} name="Requested" />
              <Figure value={projects.filter((p) => p.brief?.version).length} name="Briefed" />
              <Figure value={finalized} name="Finalized" />
            </dl>
          </section>
          <section className="block understood-box">
            <h2>What you understood</h2>
            <Curious />
            <dl>
              <Figure value={`${totals.right} of ${totals.total}`} name="Right" />
              <Figure value={totals.changed} name="Different" />
            </dl>
            <progress max={totals.total || 1} value={totals.right} aria-label="Points and questions you got right" />
          </section>
          <section className="block time-box">
            <h2>Total time</h2>
            <Clock />
            <dl>
              <Figure
                value={timed.length ? totalTime(timed.map((p) => p.estimate), totals.hours) : "Not set yet"}
                name={
                  timed.length
                    ? `To build your projects${changes && `, with ${changes}`}${untimed ? `. ${plural(untimed, "client")} not counted yet` : ""}`
                    : `Add your time to build in stage 2${changes && `. So far, ${changes}`}`
                }
              />
            </dl>
          </section>
          <section className="block brief-box">
            <h2>Final briefs</h2>
            <Paper />
            <dl>
              <Figure value={finalized} name="Confirmed" />
              <Figure value={unsettled} name="Details to confirm" />
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}
