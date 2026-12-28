import { findVague, locate, NEGATIVE, UNSURE } from "./quotes";
import { TOPICS, TOPIC_KEYS, type Point, type Question, type RawPoint, type Topic } from "./types";

const FILLER = new Set(
  "a an and are be by can client customer customers feature for from in include includes is it of on or page pages project provide section should site system that the their they this to user users visitor visitors want wants website will with".split(" "),
);
const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const related = (a: string, b: string) => a.startsWith(b.slice(0, 4)) || b.startsWith(a.slice(0, 4));

/** True when the wording says something the quote does not, such as an invented number or feature. */
const goesBeyond = (text: string, quote: string) => {
  const said = words(quote);
  return words(text).some((w) => !FILLER.has(w) && !said.some((s) => (/\d/.test(w) ? s === w : related(w, s))));
};

/** Up to four words on either side of the quote, without leaving its sentence or clause. */
const nearby = (message: string, start: number, end: number) => {
  const before = message.slice(0, start).split(/[.,;!?\n]/).at(-1)!;
  const after = message.slice(end).split(/[.,;!?\n]/)[0];
  return `${before.split(/\s+/).slice(-5).join(" ")} | ${after.split(/\s+/).slice(0, 5).join(" ")}`;
};

/** Checks one suggestion against the message. Null means the client never said it. */
export function checkPoint(raw: RawPoint, message: string): Omit<Point, "id"> | null {
  const at = locate(raw.quote, message);
  if (!at) return null;
  const quote = message.slice(at.start, at.end);
  const dropsNegative = NEGATIVE.test(quote) && !NEGATIVE.test(raw.text);
  const text = !raw.text.trim() || dropsNegative || goesBeyond(raw.text, quote) ? quote : raw.text.trim();
  const context = nearby(message, at.start, at.end);

  const reason =
    NEGATIVE.test(context) && !NEGATIVE.test(text)
      ? "The words around this may mean the client does not want it."
      : UNSURE.test(`${context} ${quote}`)
        ? "The client does not sound sure about this."
        : findVague(text).length
          ? "This wording can mean different things."
          : undefined;

  return {
    topic: raw.topic,
    text,
    quote,
    start: at.start,
    status: reason ? "unclear" : raw.status,
    reason: reason ?? (raw.status === "unclear" ? "This could mean several things." : undefined),
    question: raw.question.trim() || `You wrote "${quote}". ${TOPICS[raw.topic].question}`,
  };
}

/** Turns untrusted suggestions into the final review: checked points, vague words and missing topics. */
export function buildPoints(raw: RawPoint[], message: string): Point[] {
  const found: Omit<Point, "id">[] = [];
  for (const suggestion of raw) {
    const point = checkPoint(suggestion, message);
    if (point && !found.some((f) => f.topic === point.topic && f.start === point.start && f.quote === point.quote))
      found.push(point);
  }
  for (const { topic, term, start, end } of findVague(message)) {
    const covered = found.some((f) => f.status === "unclear" && f.start! <= start && f.start! + f.quote!.length >= end);
    if (!covered)
      found.push({
        topic,
        text: term,
        quote: term,
        start,
        status: "unclear",
        reason: "This wording can mean different things.",
        question: `You wrote "${term}". ${TOPICS[topic].question}`,
      });
  }
  const missing = TOPIC_KEYS.filter((t) => t !== "constraints" && !found.some((f) => f.topic === t));
  const order = (t: Topic) => TOPIC_KEYS.indexOf(t);
  return [
    ...found.sort((a, b) => order(a.topic) - order(b.topic)).map((f) => ({ ...f, id: `${f.topic}-${f.start}-${f.quote!.length}` })),
    ...missing.map((topic) => ({
      id: `missing-${topic}`,
      topic,
      text: TOPICS[topic].label,
      status: "missing" as const,
      question: TOPICS[topic].question,
    })),
  ];
}

/** At most five questions, at most two per topic, costliest topics first. */
export function pickQuestions(points: Pick<Point, "id" | "topic" | "status" | "question">[]): Question[] {
  const perTopic: Partial<Record<Topic, number>> = {};
  return points
    .filter((p) => p.status !== "confirmed")
    .sort((a, b) => TOPIC_KEYS.indexOf(a.topic) - TOPIC_KEYS.indexOf(b.topic))
    .filter((p) => (perTopic[p.topic] = (perTopic[p.topic] ?? 0) + 1) <= 2)
    .slice(0, 5)
    .map(({ id, topic, question }) => ({ id, topic, text: question }));
}
