import { checklist, TBC, type BriefLine, type Label } from "./brief";
import { numbers } from "./plan";
import { NEGATIVE } from "./quotes";
import type { z } from "zod";
import { TOPICS, type Mode, type RawBrief, type Role, type Topic } from "./types";

/** One line of the finished brief. `original` is the wording before the AI tidied it. */
export type Entry = BriefLine & {
  original: string;
  /** What stood here before the freelancer proposed something else. */
  before?: string;
  /** What the client said to a proposed line. */
  ok?: boolean;
  /** What the client wants instead of a proposed line they refused. */
  reply?: string;
};

export type Brief = {
  /** `editing` and `draft` are only for the freelancer. `changes` means the client asked for changes. */
  status: "editing" | "draft" | "sent" | "changes" | "confirmed";
  /** How often it was sent. */
  version: number;
  date: string;
  mode: Mode;
  overview: string;
  estimate: string;
  entries: Entry[];
  /** What the client wants changed. */
  request: string;
  notice?: string;
};

export type Summary = { overview: string; texts: Record<string, string>; mode: Mode; notice?: string };

/** With the client, or finished. Earlier stages are locked then. */
export const isClosed = (brief: Brief | null) => brief?.status === "sent" || brief?.status === "confirmed";
export const isSettled = (l: BriefLine) => l.label !== "proposed" && l.label !== "to_be_confirmed";

/** The people a text speaks about, in order. "You" and "we" depend on who wrote it. Possessives such as "our menu" and "the client's menu" are not counted. */
function people(text: string, by?: Role): string {
  const found = [...text.replace(/\bthank you\b/gi, "").matchAll(/\b(?:(client|freelancer)(?!['’]s\b)|(you)|(we|i|us|me))\b/gi)].flatMap(([word, named, you]) => {
    if (named) return word.toLowerCase();
    if (!by) return [];
    return (by === "client") === !you ? "client" : "freelancer";
  });
  return found.filter((p, i) => p !== found[i - 1]).join();
}

/** The AI may leave people out, but it may not swap them: "You buy the domain, we pay" must not become "The client buys the domain". */
function samePeople(text: string, line: BriefLine): boolean {
  const named = people(text);
  // The answer decides. The freelancer's question only counts when the answer names nobody.
  return !named || named === (people(line.quote ?? line.text, line.by) || (line.question ? people(line.question, "freelancer") : ""));
}

/** Keeps the AI's wording only where no person, number, "no" or contact detail changed. Every other line stays as it was written. */
export function checkSummary(raw: z.infer<typeof RawBrief>, lines: BriefLine[]): Pick<Summary, "overview" | "texts"> {
  const same = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();
  const texts: Record<string, string> = {};
  lines.forEach((line, i) => {
    const text = raw.lines.find((l) => l.id === `L${i + 1}`)?.text.trim();
    // An answer is often stored with its question, and a number in the question may go.
    const kept = text && (same(numbers(text), numbers(line.text)) || (line.quote !== undefined && same(numbers(text), numbers(line.quote))));
    if (text && kept && samePeople(text, line) && !text.includes("•") && NEGATIVE.test(text) === NEGATIVE.test(line.text) && text.length <= (line.text.length + (line.question?.length ?? 0)) * 2 + 80) texts[line.id] = text[0].toUpperCase() + text.slice(1);
  });
  const overview = raw.overview.trim();
  const known = lines.filter(isSettled).flatMap((l) => numbers(l.text));
  // The overview has no line to compare with, so it may not say who does what.
  const fine = !people(overview) && !overview.includes("•") && overview.length <= 900 && numbers(overview).every((n) => known.includes(n));
  return { overview: fine ? overview : "", texts };
}

/** Builds the brief to preview. A proposed line the client already accepted stays accepted. `base` holds the lines without the freelancer's edits. */
export function makeBrief(lines: BriefLine[], base: BriefLine[], summary: Summary, estimate: string, old: Brief | null): Brief {
  const entries = lines.map((line): Entry => {
    const entry: Entry = { ...line, original: line.text, text: line.label === "to_be_confirmed" ? line.text : (summary.texts[line.id] ?? line.text) };
    if (line.label !== "proposed") return entry;
    if (old?.entries.some((e) => e.id === line.id && e.original === line.text && e.ok)) return { ...entry, label: "agreed", ok: true };
    const was = base.find((l) => l.id === line.id);
    return { ...entry, before: was && was.label !== "proposed" ? (was.label === "to_be_confirmed" ? was.quote || "Not answered" : was.text) : undefined };
  });
  return { status: "draft", version: old?.version ?? 0, date: new Date().toISOString(), mode: summary.mode, overview: summary.overview, estimate: estimate.trim(), entries, request: "", notice: summary.notice };
}

/** The client accepts the whole brief, so every proposed line becomes agreed. */
export const confirmBrief = (brief: Brief): Brief => ({
  ...brief,
  status: "confirmed",
  date: new Date().toISOString(),
  entries: brief.entries.map((e) => (e.label === "proposed" ? { ...e, label: "agreed", before: undefined, ok: true } : e)),
});

export type Section = { title: string; kind: "facts" | "table" | "list" | "changes" | "open"; rows: Entry[]; facts?: { name: string; text: string }[] };

/** Sorts the brief into the parts people read. Empty parts are left out. */
export function sections({ entries, estimate }: Brief): Section[] {
  const settled = entries.filter(isSettled);
  // A part to leave out must be recognised in both wordings.
  const wanted = checklist(entries.map((e) => ({ ...e, text: e.original }))).map((e) => e.id);
  const build = (checklist(entries) as Entry[]).filter((e) => wanted.includes(e.id));
  const work: Topic[] = ["deliverable", "pages", "features"];
  const pick = (topics: Topic[]) => settled.filter((e) => topics.includes(e.topic));
  const fact = (topic: Topic) => {
    const found = pick([topic]).filter((e) => topic !== "deliverable" || build.includes(e));
    // "20 February" reads better here than the question with its answer.
    const text = found
      .map((e) => (e.text === e.original && e.label === "answered" && e.quote) || e.text)
      .map((text) => text.replace(/\.$/, ""))
      .join("; ");
    return { name: TOPICS[topic].label, text: text || (entries.some((e) => e.topic === topic && e.label === "proposed") ? "Proposed, see the changes to approve" : TBC) };
  };
  const all: Section[] = [
    { title: "At a glance", kind: "facts", rows: [], facts: [fact("deliverable"), fact("deadline"), fact("budget"), { name: "Time to build", text: estimate || TBC }] },
    { title: "Deliverables checklist", kind: "table", rows: build },
    { title: "Not included", kind: "list", rows: pick(work).filter((e) => !build.includes(e)) },
    { title: "Content, design and responsibilities", kind: "table", rows: pick(["content", "design", "responsibilities", "constraints"]) },
    { title: "Finished when", kind: "list", rows: pick(["done"]) },
    { title: "Changes to approve", kind: "changes", rows: entries.filter((e) => e.label === "proposed") },
    { title: "Still to be confirmed", kind: "open", rows: entries.filter((e) => e.label === "to_be_confirmed") },
  ];
  return all.filter((s) => s.facts || s.rows.length);
}

const NOTES: Record<Label, string> = { confirmed: "confirmed", agreed: "agreed by client", answered: "client's words", proposed: "proposed, not agreed yet", to_be_confirmed: "" };

/** The same brief as plain text, for pasting into an email or a document. */
export const documentText = (name: string, brief: Brief, asked: string) =>
  [
    `PROJECT BRIEF: ${name}`,
    "",
    brief.overview || `What the client asked for: "${asked}"`,
    ...sections(brief).flatMap((s, i) => [
      "",
      `${i + 1}. ${s.title.toUpperCase()}`,
      ...(s.facts ?? []).map((f) => `- ${f.name}: ${f.text}`),
      ...s.rows.map((r) => {
        const topic = TOPICS[r.topic].label;
        if (s.kind === "open") return `- ${topic}: ${r.about ? `${r.about} ` : ""}${TBC}${r.quote ? ` (client said: "${r.quote}")` : ""}`;
        return `${s.title === "Deliverables checklist" ? "[ ]" : "-"} ${topic}: ${r.text} (${NOTES[r.label]})`;
      }),
    ]),
  ].join("\n");
