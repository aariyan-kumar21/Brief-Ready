import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST as compare } from "@/app/api/compare/route";
import { POST as review } from "@/app/api/review/route";

vi.mock("server-only", () => ({}));

let visitor = 0;
const send = (body: unknown, ip = `visitor-${visitor++}`) =>
  new Request("http://localhost/api", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify(body) });
const gemini = (result: unknown) =>
  Response.json({ steps: [{ type: "thought" }, { type: "model_output", content: [{ type: "text", text: JSON.stringify(result) }] }] });
const MESSAGE = "Build a website where customers can order food. Mail me@shop.com";
const website = { topic: "deliverable", text: "Website", status: "confirmed", quote: "website", question: "" };

beforeEach(() => {
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("hides contacts from the AI and drops details the client never wrote", async () => {
  const fetch = vi.fn(async (_url: string, _init: RequestInit) =>
    gemini({ points: [website, { ...website, topic: "budget", text: "Budget of 500", quote: "budget is 500" }, { ...website, topic: "content", text: "", quote: "Mail •••••••••••" }] }),
  );
  vi.stubGlobal("fetch", fetch);
  const data = await (await review(send({ message: MESSAGE, basic: false }))).json();
  expect(fetch.mock.calls[0][1].body).not.toContain("me@shop.com");
  expect(data.mode).toBe("ai");
  expect(data.points.find((p: { topic: string }) => p.topic === "budget").status).toBe("missing");
  expect(data.points.find((p: { topic: string }) => p.topic === "content").quote).toBe("Mail me@shop.com");
});

it("retries, then uses the basic check", async () => {
  const busy = async () => new Response("", { status: 503 });
  const fetch = vi.fn().mockImplementationOnce(busy).mockImplementationOnce(busy).mockResolvedValueOnce(gemini({ points: [website] }));
  vi.stubGlobal("fetch", fetch);
  expect((await (await review(send({ message: MESSAGE, basic: false }))).json()).mode).toBe("ai");
  expect(fetch.mock.calls.map((c) => JSON.parse(c[1].body).model)).toEqual(["gemini-3.5-flash-lite", "gemini-3.5-flash-lite", "gemini-3.8-flash"]);

  vi.stubGlobal("fetch", vi.fn(async () => gemini({ wrong: "shape" })));
  const data = await (await review(send({ message: MESSAGE, basic: false }))).json();
  expect(data).toMatchObject({ mode: "basic", notice: expect.stringContaining("unavailable") });
});

it("sends nothing to the AI in the basic check or without a key", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  await review(send({ message: MESSAGE, basic: true }));
  vi.stubEnv("GEMINI_API_KEY", "");
  await review(send({ message: MESSAGE, basic: false }));
  await compare(send({ reply: "1. Cart", basic: false, questions: [{ id: "a", text: "How?", guess: "" }] }));
  expect(fetch).not.toHaveBeenCalled();
});

it("refuses bad input and too many AI requests", async () => {
  vi.stubEnv("GEMINI_API_KEY", "");
  expect((await review(send({ message: "short", basic: true }))).status).toBe(400);
  expect((await review(new Request("http://localhost", { method: "POST", body: "not json" }))).status).toBe(400);
  expect((await compare(send({ reply: "Yes", basic: true, questions: [] }))).status).toBe(400);
  for (let i = 0; i < 10; i++) expect((await review(send({ message: MESSAGE, basic: false }, "busy"))).status).toBe(200);
  expect((await review(send({ message: MESSAGE, basic: false }, "busy"))).status).toBe(429);
});
