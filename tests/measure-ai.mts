/**
 * Measures the real AI on the samples that have `ai` answers. It uses one free request for each sample.
 * Start the app, then run: node tests/measure-ai.mts
 */
import { SAMPLES } from "./messages.ts";

type Point = { quote?: string; text: string; status: string };
const samples = SAMPLES.filter((s) => s.ai);
let found = 0;
let right = 0;
let total = 0;
let answered = 0;

// One at a time with a pause, because the free tier allows few requests a minute.
for (const { message, ai } of samples) {
  const response = await fetch("http://localhost:3000/api/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, basic: false }) });
  const review = await response.json();
  await new Promise((done) => setTimeout(done, 5_000));
  if (review.mode !== "ai") {
    console.log(`No AI answer for: ${message.slice(0, 50)}`);
    continue;
  }
  answered++;
  for (const [phrase, status] of ai!) {
    const points: Point[] = review.points.filter((p: Point) => p.quote?.toLowerCase().includes(phrase.toLowerCase()));
    total++;
    if (points.length) found++;
    if (points.some((p) => p.status === status)) right++;
    else console.log(`"${phrase}" should be ${status}, got ${points.map((p) => p.status).join(", ") || "nothing"}`);
  }
}
console.log(`AI answered ${answered} of ${samples.length}. Details found: ${found} of ${total}. Found with the right status: ${right} of ${total}.`);
