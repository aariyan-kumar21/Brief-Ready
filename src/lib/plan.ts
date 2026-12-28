import { basicPoints } from "./basic";
import { locate, NEGATIVE } from "./quotes";
import { pickQuestions } from "./review";
import type { OpenPoint, PlanPoint, Question, RawPlan } from "./types";

const MAX_QUESTIONS = 5;
export const numbers = (text: string): string[] => text.match(/\d+/g) ?? [];

/**
 * Checks what the AI made of the freelancer's notes. A point that changes a number or loses a "no" goes back to their own words.
 * A point without a matching quote is kept without one, so the freelancer sees that it needs a closer look.
 */
export function buildPlan(raw: RawPlan, notes: string, open: OpenPoint[]): { points: PlanPoint[]; questions: Question[] } {
  const points: PlanPoint[] = [];
  for (const { topic, text, quote } of raw.points) {
    const at = locate(quote, notes);
    const own = at ? notes.slice(at.start, at.end) : undefined;
    const said = numbers(own ?? notes);
    const changed = !text.trim() || text.includes("•") || numbers(text).some((n) => !said.includes(n)) || (own && NEGATIVE.test(own) && !NEGATIVE.test(text));
    const line = changed ? own : text.trim();
    if (line && !points.some((p) => p.text === line)) points.push({ id: `point-${points.length}`, topic, text: line, quote: own });
  }
  const asked = raw.questions.filter((q) => q.text.trim()).slice(0, MAX_QUESTIONS);
  // Gaps that neither the notes nor the AI touched fill the remaining places. The brief keeps the rest as "To be confirmed".
  const covered = new Set([...points, ...asked].map((x) => x.topic));
  const gaps = pickQuestions(open.filter((p) => !covered.has(p.topic)));
  const questions = [...asked, ...gaps].slice(0, MAX_QUESTIONS).map(({ topic, text }, i) => ({ id: `question-${i}`, topic, text: text.trim() }));
  return { points, questions };
}

/** Without AI: every sentence becomes a point, or a question if it ends with a question mark. */
export function basicPlan(notes: string): RawPlan {
  const lines = notes
    .split(/\n+|(?<=[.!?])\s+/)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").trim())
    .filter((line) => /\p{L}{2}/u.test(line))
    .map((text) => ({ topic: basicPoints(text)[0]?.topic ?? ("features" as const), text, quote: text }));
  return { points: lines.filter((l) => !l.text.endsWith("?")), questions: lines.filter((l) => l.text.endsWith("?")) };
}
