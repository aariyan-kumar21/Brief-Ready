import { TOPIC_KEYS, type Item, type Note, type OpenPoint, type Plan, type Point, type Role } from "./types";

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

const later = (item: Item) => item.thread.slice(item.settled);
/** A change the client asked for that nobody has answered yet. */
const isOpenRequest = (n: Note) => n.by === "client" && !n.answer;

/** Who has to answer the last change asked for on this item, if anyone. */
export const waitsFor = (item: Item): Role | undefined => {
  const last = later(item).at(-1);
  return last && !last.answer ? (last.by === "client" ? "freelancer" : "client") : undefined;
};

/** What stands now: the sent answer with every accepted change. `open` also counts changes the client is still asking for. */
function standing(item: Item, open = false): string {
  const start = clientWords(item) || (item.verdict === "right" ? item.text : "");
  return later(item)
    .filter((n) => n.answer === "yes" || (open && isOpenRequest(n)))
    .reduce((words, n) => (n.by === "client" && !n.whole && words ? `${words.replace(/[.\s]+$/, "")}. ${n.text}` : n.text), start);
}

/** The wording both sides agreed to after the review was sent. */
export const agreedChange = (item: Item) => (later(item).some((n) => n.answer === "yes") ? standing(item) : undefined);

/** Marks the client's open requests as accepted or not, or opens them again. */
export const answerRequests = (item: Item, answer: Note["answer"]): Note[] => {
  const at = item.thread.findLastIndex((n, i) => i < item.settled || n.by === "freelancer") + 1;
  return item.thread.map((n, i) => (i >= at ? { ...n, answer: n.answer === "yes" ? "yes" : answer } : n));
};

/** A copy of the client's current answers for them to change. */
export const startRevision = (items: Item[]): Item[] =>
  items.map((i) => {
    const moved = later(i).some((n) => n.answer === "yes" || isOpenRequest(n));
    const thread: Note[] = moved ? [{ by: "client", text: standing(i, true) }] : i.thread.slice(0, i.settled);
    return { ...i, verdict: moved && i.text ? "different" : i.verdict, thread, settled: thread.length, drafts: { ...i.drafts, client: thread.length ? "" : i.drafts.client } };
  });

/**
 * Puts the client's edits into the sent items. Changing an answer they already gave becomes a request the freelancer has to accept.
 * A first answer, a removed answer and "that's right" count at once.
 */
export function applyRevision(items: Item[], revision: Item[]): { items: Item[]; changed: Item[] } {
  const same = (a: string, b: string) => a.replace(/\s+/g, " ").trim() === b.replace(/\s+/g, " ").trim();
  const before = startRevision(items);
  const changed: Item[] = [];
  const next = items.map((old, at) => {
    const found = revision.find((r) => r.id === old.id);
    if (!found) return old;
    const edited = { ...found, settled: found.thread.length };
    const words = clientWords(edited);
    const right = edited.verdict === "right";
    if ((!old.text || edited.verdict === before[at].verdict) && (right || same(words, clientWords(before[at])))) return old;

    const drafts = { ...old.drafts, client: "" };
    const now = standing(old);
    let item: Item;
    if (right || !words || !now) item = { ...old, verdict: edited.verdict, thread: edited.thread, settled: edited.settled, drafts, overruled: undefined };
    else {
      const thread = waitsFor(old) === "freelancer" ? old.thread.slice(0, old.thread.findLastIndex((n, i) => i < old.settled || !isOpenRequest(n)) + 1) : old.thread.map((n, i): Note => (i >= old.settled && !n.answer ? { ...n, answer: "no" } : n));
      // Going back to the answer that already stands only takes the request back.
      item = { ...old, drafts, thread: same(words, now) ? thread : [...thread, { by: "client", text: words, whole: true }] };
    }
    changed.push(item);
    return item;
  });
  return { items: next, changed };
}

export const isWrong = (item: Item) => !!item.text && item.verdict === "different" && !item.overruled;

/** Wrong at first, or changed by both sides after the client had already answered. */
export const isChanged = (item: Item) => isWrong(item) || (agreedChange(item) !== undefined && !!(item.text || clientWords(item)));

/** Everything the freelancer wrote or asked, and details from the client's message that changed later. */
export const compared = (items: Item[]) => items.filter((i) => i.from === "freelancer" || i.verdict === "different" || later(i).length > 0);

export function score(items: Item[]) {
  const all = compared(items);
  const changed = all.filter(isChanged);
  const open = all.filter((i) => !i.text && !standing(i)).length;
  return {
    total: all.length,
    right: all.length - changed.length - open,
    changed: changed.length,
    open,
    hours: changed.reduce((sum, i) => sum + (Number(i.hours) || 0), 0),
  };
}
