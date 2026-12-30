import type { z } from "zod";
import { numbers } from "./plan";
import { locate, NEGATIVE, UNSURE } from "./quotes";
import type { Item, RawReply, ReplyAnswer } from "./types";

type Asked = Pick<Item, "id" | "text" | "question">;

/** A plain yes with nothing after it. "Yes, but in blue" is not one. */
const YES = /^(?:(?:yes|yeah|yep|ok|okay|correct|right|agreed|perfect|sure|exactly|haan|that(?:['’]s| is) (?:right|correct|fine)|this is (?:right|correct)|looks good|please)[\s,.!]*)+$/i;

/** "1, 2 and 4 are right" names lines of the list, so those numbers are not details. */
const LINES = /^\W*(?:points?|numbers?|lines?)?\s*(\d{1,2}(?:\s*(?:,|and|&)\s*\d{1,2})*)\s*(?:is|are|ok|okay|yes|right|fine|correct|good)\b/i;

/** The points and questions to send in WhatsApp or email. The numbers let the reply be matched without AI. */
export const replyMessage = (items: Asked[], estimate: string) =>
  [
    "Hi, before I start I want to be sure I understood you. Please answer each number.",
    items.map((i, n) => `${n + 1}. ${i.text ? `${i.text} Is that right?` : i.question}`).join("\n"),
    ...(estimate.trim() ? [`I expect this to take ${estimate.trim()}.`] : []),
  ].join("\n\n");

/** Checks which answer belongs to which point. Every answer must be the client's own words, and "right" must really sound like a yes. */
export function checkReply(raw: z.infer<typeof RawReply>, reply: string, items: Asked[]): ReplyAnswer[] {
  const answers: ReplyAnswer[] = [];
  for (const { id, agrees, quote } of raw.answers) {
    const item = items[Number(id.replace(/^I/, "")) - 1];
    const at = item && locate(quote, reply);
    if (!at || answers.some((a) => a.id === item.id)) continue;
    const words = reply.slice(at.start, at.end);
    // The words after the quote count too, because "yes" may continue as "yes, but in blue".
    const clause = words + reply.slice(at.end).split(/[.!?\n]/)[0];
    const named = LINES.exec(clause)?.[1];
    const rest = named && numbers(named).includes(id.replace(/^I/, "")) ? clause.replace(named, "") : clause;
    const same = numbers(rest).every((n) => numbers(item.text).includes(n));
    const yes = !!item.text && agrees && same && (NEGATIVE.test(clause) ? NEGATIVE.test(item.text) : true) && !UNSURE.test(clause) && !/\b(?:but|except|instead|however)\b/i.test(clause);
    // A "yes" that does not hold is left open for the freelancer to ask again, not turned into something the client did not say.
    if (item.text && agrees && !yes) continue;
    answers.push({ id: item.id, right: yes, quote: words, start: at.start });
  }
  return answers;
}

/** Without AI: "1. yes" and "2) a cart" are matched by their number. */
export function basicReply(reply: string, items: Asked[]): z.infer<typeof RawReply> {
  const parts = [...reply.matchAll(/(?:^|\n)\s*(\d{1,2})\s*[.):-]\s*([\s\S]*?)(?=\n\s*\d{1,2}\s*[.):-]|$)/g)];
  return { answers: parts.map(([, n, words]) => ({ id: `I${n}`, agrees: !!items[+n - 1]?.text && YES.test(words.trim()), quote: words.trim() })) };
}

/** Puts the answers into the items, as if the client had sent the review themselves. Anything without an answer stays open. */
export const applyReply = (items: Item[], answers: ReplyAnswer[]): Item[] =>
  items.map((item) => {
    const answer = answers.find((a) => a.id === item.id);
    if (!answer) return item;
    return answer.right ? { ...item, verdict: "right", thread: [], settled: 0 } : { ...item, verdict: "different", thread: [{ by: "client", text: answer.quote }], settled: 1 };
  });
