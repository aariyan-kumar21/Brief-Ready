import { isSuggested } from "./checklists";
import { findVague, NEGATIVE, UNSURE } from "./quotes";
import { TOPIC_KEYS, type Item, type Role, type Topic } from "./types";
import { agreedChange, clientWords } from "./understanding";

export type Label = "confirmed" | "agreed" | "answered" | "to_be_confirmed" | "proposed";
/** `by` is who wrote the words, so "you" and "we" can be understood. It is empty when both sides may have written them. */
export type BriefLine = { id: string; topic: Topic; text: string; label: Label; quote?: string; question?: string; by?: Role; /** What an open line is about. */ about?: string };
export const TBC = "To be confirmed";

/** "No, a cart on the website" corrects a point, so only "a cart on the website" is what they want. "No, that is not needed" keeps its "No". */
function wanted(words: string) {
  const rest = words.replace(/^no\s*[,.!:;-]\s*/i, "");
  return !rest || /^thank/i.test(rest) || NEGATIVE.test(rest.split(/[,.;]/)[0]) ? words : rest;
}

function toLine(item: Item): BriefLine {
  const { id, topic, text, quote, question, verdict } = item;
  const own = (words: string) => (question ? words : wanted(words));
  const change = agreedChange(item);
  if (change) return { id, topic, text: own(change), label: "agreed", question: question || undefined };
  if (verdict === "right") return item.from === "client" ? { id, topic, text, label: "confirmed", quote, by: "client" } : { id, topic, text, label: "agreed", by: "freelancer" };
  const said = own(clientWords(item));
  // "As soon as possible" is an answer, but it does not settle a date.
  const settled = said && !UNSURE.test(said) && !findVague(said).some((v) => v.topic === topic);
  if (!settled) return { id, topic, text: TBC, label: "to_be_confirmed", quote: said || quote, about: text || question };
  // "Yes" means nothing without its question.
  const short = said.split(/\s+/).length < 3;
  return { id, topic, text: short && question ? `${question} ${said}` : said, label: "answered", quote: said, question: short ? undefined : question || undefined, by: "client" };
}

/** Topics nobody has raised yet, so the brief shows them instead of hiding the gap. */
const untouched = (items: Item[]): BriefLine[] =>
  TOPIC_KEYS.filter((t) => t !== "constraints" && !items.some((i) => i.topic === t)).map((topic) => ({ id: `open-${topic}`, topic, text: TBC, label: "to_be_confirmed" }));

/** Builds the brief. Changing a line makes it Proposed, because the client has not agreed to the new wording. */
export function buildBrief(items: Item[], edits: Record<string, string>, added: BriefLine[]): BriefLine[] {
  // Our own suggestions only count once the client has answered them.
  const asked = items.filter((i) => !isSuggested(i) || clientWords(i) || agreedChange(i));
  return [...asked.map(toLine), ...untouched(asked), ...added].map((line) => {
    const edit = edits[line.id];
    if (edit === undefined || edit === line.text) return line;
    return edit.trim() ? { ...line, text: edit, label: "proposed", by: undefined } : { ...line, text: "", label: "to_be_confirmed" };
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
