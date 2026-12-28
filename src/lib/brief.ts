import { findVague, locate, UNSURE } from "./quotes";
import { TOPICS, type Answer, type Point, type Question, type Topic } from "./types";

export type Label = "confirmed" | "answered" | "to_be_confirmed" | "proposed";
export type BriefLine = { id: string; topic: Topic; text: string; label: Label; quote?: string };
export const TBC = "To be confirmed";

/** Builds the brief. Changing a line makes it Proposed, because the client has not agreed to the new wording. */
export function buildBrief(input: {
  points: Point[];
  questions: Question[];
  answers: Answer[];
  reply: string;
  edits: Record<string, string>;
  added: BriefLine[];
}): BriefLine[] {
  const { points, questions, answers, reply, edits, added } = input;
  const lines = points.map(({ id, topic, text, status, quote }): BriefLine => {
    if (status === "confirmed") return { id, topic, text, label: "confirmed", quote };
    const answer = answers.find((a) => a.id === id && a.result !== "not_answered");
    const said = answer?.said.trim() ?? "";
    // "Yes" means nothing without its question.
    const short = said.split(/\s+/).length < 3 ? `${questions.find((q) => q.id === id)?.text ?? ""} ` : "";
    const settled = said && locate(said, reply) && !UNSURE.test(said) && !findVague(said).some((v) => v.topic === topic);
    return settled
      ? { id, topic, text: (short + said).trim(), label: "answered", quote: said }
      : { id, topic, text: TBC, label: "to_be_confirmed", quote: said || quote };
  });
  return [...lines, ...added].map((line) => {
    const edit = edits[line.id];
    if (edit === undefined || edit === line.text) return line;
    return edit.trim() ? { ...line, text: edit, label: "proposed" } : { ...line, text: "", label: "to_be_confirmed" };
  });
}

/** Only things the client asked for can become deliverables, so "No" is left out. */
export const checklist = (lines: BriefLine[]) =>
  lines.filter(
    (l) =>
      ["deliverable", "pages", "features"].includes(l.topic) &&
      ["confirmed", "answered"].includes(l.label) &&
      !/^(?:no|not|none|never|without|don['’]?t)\b/i.test(l.quote ?? ""),
  );

export function briefText(lines: BriefLine[]) {
  const note: Record<Label, string> = {
    confirmed: " (confirmed)",
    answered: " (answered by client)",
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
    "",
    "DELIVERABLES CHECKLIST",
    ...(items.length ? items : ["Nothing confirmed yet"]),
  ].join("\n");
}
