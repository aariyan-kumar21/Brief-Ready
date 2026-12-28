import { findVague, UNSURE } from "./quotes";
import { TOPICS, TOPIC_KEYS, type Item, type Topic } from "./types";
import { agreedChange, clientWords } from "./understanding";

export type Label = "confirmed" | "agreed" | "answered" | "to_be_confirmed" | "proposed";
export type BriefLine = { id: string; topic: Topic; text: string; label: Label; quote?: string };
export const TBC = "To be confirmed";

function toLine(item: Item): BriefLine {
  const { id, topic, text, quote, question, verdict } = item;
  const change = agreedChange(item);
  if (change) return { id, topic, text: change, label: "agreed" };
  if (verdict === "right") return item.from === "client" ? { id, topic, text, label: "confirmed", quote } : { id, topic, text, label: "agreed" };
  const said = clientWords(item);
  // "As soon as possible" is an answer, but it does not settle a date.
  const settled = said && !UNSURE.test(said) && !findVague(said).some((v) => v.topic === topic);
  if (!settled) return { id, topic, text: TBC, label: "to_be_confirmed", quote: said || quote };
  // "Yes" means nothing without its question.
  const short = said.split(/\s+/).length < 3;
  return { id, topic, text: short && question ? `${question} ${said}` : said, label: "answered", quote: said };
}

/** Topics nobody has raised yet, so the brief shows them instead of hiding the gap. */
const untouched = (items: Item[]): BriefLine[] =>
  TOPIC_KEYS.filter((t) => t !== "constraints" && !items.some((i) => i.topic === t)).map((topic) => ({ id: `open-${topic}`, topic, text: TBC, label: "to_be_confirmed" }));

/** Builds the brief. Changing a line makes it Proposed, because the client has not agreed to the new wording. */
export function buildBrief(items: Item[], edits: Record<string, string>, added: BriefLine[]): BriefLine[] {
  return [...items.map(toLine), ...untouched(items), ...added].map((line) => {
    const edit = edits[line.id];
    if (edit === undefined || edit === line.text) return line;
    return edit.trim() ? { ...line, text: edit, label: "proposed" } : { ...line, text: "", label: "to_be_confirmed" };
  });
}

/** Lines about what to leave out, such as "No", "There is no blog" or "Skip the blog". */
const LEFT_OUT = /^(?:there (?:is|are|will be|should be) |(?:the|your) (?:web ?)?(?:site|app) (?:has|will have|should have|does|should|will) |(?:we|i) (?:will |do |should )?)?(?:no|not|none|never|without|don['’]?t|skip|exclude|avoid|leave out)\b/i;

/** Only things the client asked for or agreed to can become deliverables, so anything to leave out is not listed. */
export const checklist = (lines: BriefLine[]) =>
  lines.filter(
    (l) =>
      ["deliverable", "pages", "features"].includes(l.topic) &&
      ["confirmed", "agreed", "answered"].includes(l.label) &&
      ![l.text, l.quote ?? ""].some((t) => LEFT_OUT.test(t)),
  );

export function briefText(lines: BriefLine[], estimate = "") {
  const note: Record<Label, string> = {
    confirmed: " (confirmed)",
    agreed: " (agreed by client)",
    answered: " (client's words)",
    to_be_confirmed: "",
    proposed: " (proposed, not agreed yet)",
  };
  const items = checklist(lines).map((l) => `[ ] ${l.text}`);
  return [
    "PROJECT BRIEF",
    ...lines.map((l) => {
      const open = l.label === "to_be_confirmed";
      return `${TOPICS[l.topic].label}: ${open ? TBC : l.text}${open && l.quote ? ` (client said: "${l.quote}")` : note[l.label]}`;
    }),
    ...(estimate.trim() ? [`Time to build: ${estimate.trim()} (freelancer's estimate)`] : []),
    "",
    "DELIVERABLES CHECKLIST",
    ...(items.length ? items : ["Nothing confirmed yet"]),
  ].join("\n");
}
