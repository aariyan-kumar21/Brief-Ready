import { TOPIC_KEYS, type Item, type Note, type OpenPoint, type Plan, type Point } from "./types";

const blank = { hours: "", thread: [], drafts: { client: "", freelancer: "" }, settled: 0 };

export const openPoints = (points: Point[]) =>
  points.filter((p): p is Point & OpenPoint => p.status !== "confirmed").sort((a, b) => TOPIC_KEYS.indexOf(a.topic) - TOPIC_KEYS.indexOf(b.topic));

/** Everything the client is asked to review: the freelancer's points, their questions, and what the client already said. */
export function makeItems(points: Point[], plan: Pick<Plan, "points" | "questions">): Item[] {
  return [
    ...plan.points.filter((p) => p.text.trim()).map(({ id, topic, text }): Item => ({ ...blank, id, topic, question: "", from: "freelancer", text: text.trim() })),
    ...plan.questions.filter((q) => q.text.trim()).map(({ id, topic, text }): Item => ({ ...blank, id, topic, question: text.trim(), from: "freelancer", text: "" })),
    ...points
      .filter((p) => p.status === "confirmed")
      .map(({ id, topic, text, quote }): Item => ({ ...blank, id, topic, question: "", quote, from: "client", text, verdict: "right" })),
  ];
}

/** What the client wrote in the thread before sending the review. */
export const clientWords = (item: Item) =>
  item.thread
    .slice(0, item.settled)
    .filter((n) => n.by === "client")
    .map((n) => n.text)
    .join(" ");

/** The freelancer suggested a change and the client has not answered it. */
export const isPending = (item: Item) => {
  const last = item.thread.at(-1);
  return last?.by === "freelancer" && !last.answer;
};

/** The latest suggested change the client agreed to. It replaces what they said before. */
export const agreedChange = (item: Item) => item.thread.findLast((n) => n.answer === "yes")?.text;

/** A copy of the sent answers for the client to change, without the replies that came later. */
export const startRevision = (items: Item[]): Item[] =>
  items.map((i) => {
    const thread = i.thread.slice(0, i.settled);
    return { ...i, thread, drafts: { ...i.drafts, client: thread.length ? "" : i.drafts.client } };
  });

/** Puts changed answers into the sent items. Untouched items stay as they are. A new answer overrides every earlier suggestion. */
export function applyRevision(items: Item[], revision: Item[]): { items: Item[]; changed: Item[] } {
  const words = (i: Item) => (i.verdict === "right" ? "" : clientWords(i).replace(/\s+/g, " "));
  const changed: Item[] = [];
  const next = items.map((old) => {
    const found = revision.find((r) => r.id === old.id);
    if (!found) return old;
    const edited = { ...found, settled: found.thread.length };
    if ((!old.text || edited.verdict === old.verdict) && words(edited) === words(old)) return old;
    // The freelancer judged the old answer, so that judgement no longer applies.
    const later = old.thread.slice(old.settled).map((n): Note => (n.by === "freelancer" ? { ...n, answer: "no" } : n));
    const item: Item = { ...old, verdict: edited.verdict, thread: [...edited.thread, ...later], settled: edited.settled, drafts: { ...old.drafts, client: "" }, overruled: undefined };
    changed.push(item);
    return item;
  });
  return { items: next, changed };
}

export const isWrong = (item: Item) => !!item.text && item.verdict === "different" && !item.overruled;

export function score(items: Item[]) {
  const guesses = items.filter((i) => i.from === "freelancer" && i.text);
  const wrong = guesses.filter(isWrong);
  return {
    total: guesses.length,
    right: guesses.length - wrong.length,
    wrong: wrong.length,
    hours: wrong.reduce((sum, i) => sum + (Number(i.hours) || 0), 0),
  };
}
