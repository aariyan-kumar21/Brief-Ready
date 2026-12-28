import { TOPIC_KEYS, type Extra, type Guess, type Item, type Point } from "./types";

const blank = { hours: "", thread: [], drafts: { client: "", freelancer: "" }, settled: 0 };

export const openPoints = (points: Point[]) =>
  points.filter((p) => p.status !== "confirmed").sort((a, b) => TOPIC_KEYS.indexOf(a.topic) - TOPIC_KEYS.indexOf(b.topic));

/** Everything the client is asked to review. A point without a guess is sent as a question. */
export function makeItems(points: Point[], guesses: Record<string, Guess>, extras: Extra[]): Item[] {
  return [
    ...openPoints(points).map(
      ({ id, topic, question, quote }): Item => ({ ...blank, id, topic, question, quote, from: "freelancer", text: guesses[id]?.text.trim() ?? "", hours: guesses[id]?.hours ?? "" }),
    ),
    ...extras.filter((e) => e.text.trim()).map(({ id, topic, text, hours }): Item => ({ ...blank, id, topic, question: "", from: "freelancer", text: text.trim(), hours })),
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
