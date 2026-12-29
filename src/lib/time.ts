const UNITS = ["month", "week", "day", "hour"] as const;
const SHORT = { mo: "month", w: "week", d: "day", h: "hour" } as const;
const NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
type Time = Record<(typeof UNITS)[number], number>;

/** Reads a typed estimate such as "3 weeks", "2-3 days" or "a month". A range counts as its longest time. Null when it has no clear time. */
export function readTime(text: string): Time | null {
  const plain = text.toLowerCase().replace(/\b(?:an?|[a-z]+)\b/g, (w) => (w === "a" || w === "an" ? "1" : NUMBERS.includes(w) ? String(NUMBERS.indexOf(w)) : w));
  if (/half|quarter/.test(plain)) return null;
  const found = [...plain.matchAll(/(\d+(?:\.\d+)?)\s*(?:(?:working|business|full)\s+)?(mo(?:nth)?s?|w(?:ee)?ks?|days?|h(?:ou)?rs?|[wdh])\b/g)];
  if (!found.length) return null;
  const time: Time = { month: 0, week: 0, day: 0, hour: 0 };
  for (const [, amount, unit] of found) time[SHORT[(unit.startsWith("mo") ? "mo" : unit[0]) as keyof typeof SHORT]] += Number(amount);
  return time;
}

/** Adds times unit by unit. Hours are never turned into days, because a working day differs for everyone. Empty when there is nothing to add. */
export function totalTime(estimates: string[], extraHours = 0): string {
  const sum: Time = { month: 0, week: 0, day: 0, hour: extraHours };
  for (const time of estimates.map(readTime)) if (time) for (const u of UNITS) sum[u] += time[u];
  return UNITS.filter((u) => sum[u] > 0)
    .map((u) => `${+sum[u].toFixed(2)} ${u}${sum[u] === 1 ? "" : "s"}`)
    .join(" ");
}
