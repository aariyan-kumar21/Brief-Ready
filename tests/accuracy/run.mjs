// Measures the request check on 20 messages. The expected answers were written before the first run.
// Start the app, then run: node tests/accuracy/run.mjs [--basic]
// It needs about a minute, because the app allows 10 AI requests a minute.
import { readFileSync, writeFileSync } from "node:fs";

const TOPICS = ["features", "deliverable", "deadline", "pages", "content", "budget", "design", "done", "responsibilities"];
const basic = process.argv.includes("--basic");
const cases = JSON.parse(readFileSync(new URL("./messages.json", import.meta.url), "utf8"));
const plain = (text) => text.toLowerCase().replace(/\s+/g, " ");

const ask = async ({ id, message, missing }) => {
  const started = Date.now();
  const response = await fetch("http://localhost:3000/api/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, basic }) });
  if (!response.ok) throw new Error(`Message ${id}: status ${response.status}`);
  const { points, mode } = await response.json();
  const found = points.filter((p) => p.status === "missing").map((p) => p.topic);
  return {
    id,
    mode,
    seconds: (Date.now() - started) / 1000,
    expected: missing.length,
    found: missing.filter((t) => found.includes(t)).length,
    overlooked: missing.filter((t) => !found.includes(t)),
    wrongly: TOPICS.filter((t) => found.includes(t) && !missing.includes(t)),
    confirmed: points.filter((p) => p.status === "confirmed").length,
    unproven: points.filter((p) => p.status === "confirmed" && !(p.quote && plain(message).includes(plain(p.quote)))).length,
  };
};

// Ten at once, then a pause until the app's minute is over.
const rows = await Promise.all(cases.slice(0, 10).map(ask));
if (!basic) await new Promise((done) => setTimeout(done, 61_000 - rows[0].seconds * 1000));
rows.push(...(await Promise.all(cases.slice(10).map(ask))));

const sum = (key, list = rows) => list.reduce((n, r) => n + (Array.isArray(r[key]) ? r[key].length : r[key]), 0);
const times = rows.map((r) => r.seconds).sort((a, b) => a - b);
const report = {
  date: new Date().toISOString().slice(0, 10),
  answeredByAI: rows.filter((r) => r.mode === "ai").length,
  missingDetails: { expected: sum("expected"), found: sum("found"), percent: Math.round((1000 * sum("found")) / sum("expected")) / 10, wronglyCalledMissing: sum("wrongly") },
  confirmedPoints: { total: sum("confirmed"), withoutProof: sum("unproven") },
  seconds: { middle: times[times.length >> 1], slowest: times.at(-1) },
  messages: rows,
};
writeFileSync(new URL(`./result-${basic ? "basic" : "ai"}.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({ ...report, messages: undefined }, null, 1));
for (const r of rows) if (r.overlooked.length || r.wrongly.length || r.mode !== (basic ? "basic" : "ai")) console.log(r.id, r.mode, "overlooked:", r.overlooked.join(",") || "-", "| wrongly missing:", r.wrongly.join(",") || "-");
