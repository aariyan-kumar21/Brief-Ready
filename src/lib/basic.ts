import type { RawPoint, Topic } from "./types";

type Rule = { topic: Topic; pattern: RegExp; question?: string; unclear?: boolean; needs?: RegExp };

const NUMBER = "(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve)";
const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
const DUE = /\b(?:by|before|until|deadline|launch|ready|live|finish(?:ed)?|deliver(?:ed)?|within|need(?:ed)?)\b/i;

// shortcut: word patterns for common English requests, replace if the basic check must cover other languages.
const RULES: Rule[] = [
  { topic: "deliverable", pattern: /\b(?:an? )?(?:landing page|web ?app|mobile app|online store|web ?site|app|logo|portfolio|poster|brochure|dashboard|video)\b/gi },
  { topic: "pages", pattern: new RegExp(`\\b${NUMBER}[- ]pages?\\b`, "gi") },
  { topic: "pages", pattern: /\b(?:home|about|contact|menu|gallery|pricing|services)(?: us)? page\b/gi },
  { topic: "deadline", pattern: new RegExp(`\\b(?:\\d{1,2}(?:st|nd|rd|th)?(?: of)? ${MONTH}|${MONTH} \\d{1,2}(?:st|nd|rd|th)?)\\b(?:,? \\d{4})?`, "gi"), needs: DUE },
  { topic: "deadline", pattern: /\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/g, needs: DUE },
  { topic: "deadline", pattern: new RegExp(`\\b(?:in|within) ${NUMBER} (?:days?|weeks?|months?)\\b`, "gi") },
  { topic: "deadline", pattern: /\b(?:next (?:week|month)|this (?:week|month)|(?:by|next) (?:mon|tues|wednes|thurs|fri|satur|sun)day)\b/gi, unclear: true },
  { topic: "budget", pattern: /(?:₹|\$|€|£|\brs\.? ?|\binr ?|\busd ?)\d[\d,.]*\d ?k?\b/gi, needs: /\b(?:budget|pay|spend|cost|price)\b/i },
  { topic: "budget", pattern: /\b\d[\d,]* ?(?:k )?(?:rupees|dollars|euros|pounds)\b/gi, needs: /\b(?:budget|pay|spend|cost|price)\b/i },
  { topic: "features", pattern: /\b(?:can |to )?order(?:ing|s)?(?: food| online| products)*\b/gi, unclear: true, question: "How should customers order and pay?" },
  { topic: "features", pattern: /\b(?:can |to )?(?:book(?:ing)?s?|reserv(?:e|ations?))(?: a table| online| appointments?)*\b/gi, unclear: true, question: "How should bookings work, and who confirms them?" },
  { topic: "features", pattern: /\b(?:log ?in|sign ?up|accounts?|membership)\b/gi, unclear: true, question: "Who needs an account, and what can they do with it?" },
  { topic: "features", pattern: /\bdelivery\b/gi, unclear: true, question: "Who handles delivery, and what should customers see?" },
  { topic: "features", pattern: /\b(?:online payments?|pay online|contact form|gallery|blog|shopping cart|cart|google maps?|admin panel|newsletter|search bar)\b/gi },
  { topic: "content", pattern: /\b(?:i|we)(?:['’]ll| will| can)? (?:provide|send|share|give)\b[^.,;\n]{3,60}/gi },
];

/** Finds stated details with fixed rules. Its suggestions go through the same checks as the AI's. */
export function basicPoints(message: string): RawPoint[] {
  const seen = new Set<string>();
  return RULES.flatMap(({ topic, pattern, question = "", unclear, needs }) =>
    [...message.matchAll(pattern)].flatMap((m) => {
      const key = topic + m[0].toLowerCase().replace(/^an? /, "");
      if (seen.has(key)) return [];
      seen.add(key);
      const around = message.slice(Math.max(0, m.index - 40), m.index + m[0].length + 20);
      const status = unclear || (needs && !needs.test(around)) ? "unclear" : "confirmed";
      return [{ topic, text: m[0], quote: m[0], status, question } as RawPoint];
    }),
  );
}
