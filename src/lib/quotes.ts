import type { Topic } from "./types";

const isWord = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);

/** Lowercases, straightens quotation marks and collapses spaces, remembering where each character came from. */
function normalise(text: string) {
  const chars: string[] = [];
  const from: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i].replace(/[‘’`]/, "'").replace(/[“”]/, '"').toLowerCase();
    if (/\s/.test(c)) {
      if (chars.at(-1) === " ") continue;
      chars.push(" ");
      from.push(i);
    } else {
      for (const part of c) {
        chars.push(part);
        from.push(i);
      }
    }
  }
  return { chars, from, text: chars.join("") };
}

/** Finds a quote as whole words. Returns its place in the original text, or null if the text never says it. */
export function locate(quote: string, text: string): { start: number; end: number } | null {
  const needle = normalise(quote.trim().replace(/^["'“‘]+|["'”’.,!?]+$/g, "")).text;
  if (!/\d|[\p{L}\p{N}].*[\p{L}\p{N}]/u.test(needle)) return null;
  const hay = normalise(text);
  for (let i = hay.text.indexOf(needle); i >= 0; i = hay.text.indexOf(needle, i + 1)) {
    const end = i + needle.length;
    const cutsWord =
      (isWord(needle[0]) && isWord(hay.chars[i - 1])) || (isWord(needle.at(-1)) && isWord(hay.chars[end]));
    if (!cutsWord) return { start: hay.from[i], end: hay.from[end - 1] + 1 };
  }
  return null;
}

const VAGUE: [Topic, RegExp][] = [
  ["deadline", /\b(?:as soon as possible|asap|quick(?:ly)?|soon|urgent(?:ly)?|fast|early)\b/gi],
  ["budget", /\b(?:cheap|affordable|low[- ]cost|reasonable|low budget)\b/gi],
  ["features", /\b(?:etc|some|few|stuff|basic|standard|usual|everything|and so on)\b/gi],
  [
    "design",
    /\b(?:modern|simple|clean|nice|good[- ]looking|professional|beautiful|attractive|premium|cool|unique|user[- ]friendly|eye[- ]catching|classy|elegant|stylish)\b/gi,
  ],
];

/** Words that sound clear but mean different things to different people. */
export const findVague = (text: string) =>
  VAGUE.flatMap(([topic, pattern]) =>
    [...text.matchAll(pattern)].map((m) => ({ topic, term: m[0], start: m.index, end: m.index + m[0].length })),
  );

export const NEGATIVE = /\b(?:no|not|never|without|cannot|\w+n['’]t|dont|doesnt|wont|cant|isnt|nahi)\b(?!\s+only)/i;
export const UNSURE = /\b(?:maybe|perhaps|might|possibly|not sure|unsure|don['’]?t know|no idea|you decide|up to you|i think)\b/i;

/** Hides emails and phone numbers without changing the length, so quote positions still match the original. */
export const maskContacts = (text: string) =>
  text
    .replace(/[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+/g, (m) => "•".repeat(m.length))
    .replace(/\+?\d[\d ()-]{8,}\d/g, (m) => (m.replace(/\D/g, "").length >= 10 ? "•".repeat(m.length) : m));
