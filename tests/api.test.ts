import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST as brief } from "@/app/api/brief/route";
import { POST as plan } from "@/app/api/plan/route";
import { POST as reply } from "@/app/api/reply/route";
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
  vi.stubEnv("GROQ_API_KEY", "");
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

it("switches to the backup AI when Gemini is at its limit", async () => {
  vi.stubEnv("GROQ_API_KEY", "backup-key");
  const fetch = vi.fn(async (url: string, _init: RequestInit) =>
    url.includes("groq.com") ? Response.json({ choices: [{ message: { content: JSON.stringify({ points: [website] }) } }] }) : new Response("", { status: 429 }),
  );
  vi.stubGlobal("fetch", fetch);
  expect((await (await review(send({ message: MESSAGE, basic: false }))).json()).mode).toBe("ai");
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(fetch.mock.calls[1][1].body).not.toContain("me@shop.com");
  expect(fetch.mock.calls[1][1].headers).not.toHaveProperty("x-goog-api-key");
  // Without a backup, a model at its limit is not asked twice.
  vi.stubEnv("GROQ_API_KEY", "");
  fetch.mockClear();
  await review(send({ message: MESSAGE, basic: false }));
  expect(fetch.mock.calls.map((c) => JSON.parse(c[1].body as string).model)).toEqual(["gemini-3.5-flash-lite", "gemini-3.8-flash"]);
});

it("sends nothing to the AI in the basic check or without a key", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  await review(send({ message: MESSAGE, basic: true }));
  vi.stubEnv("GEMINI_API_KEY", "");
  await review(send({ message: MESSAGE, basic: false }));
  expect(fetch).not.toHaveBeenCalled();
});

it("refuses bad input and too many AI requests", async () => {
  vi.stubEnv("GEMINI_API_KEY", "");
  expect((await review(send({ message: "short", basic: true }))).status).toBe(400);
  expect((await review(new Request("http://localhost", { method: "POST", body: "not json" }))).status).toBe(400);
  for (let i = 0; i < 10; i++) expect((await review(send({ message: MESSAGE, basic: false }, "busy"))).status).toBe(200);
  expect((await review(send({ message: MESSAGE, basic: false }, "busy"))).status).toBe(429);
});

it("summarises the freelancer's notes, hides contacts and falls back without AI", async () => {
  const body = { notes: "You want online ordering. Call me on +91 98765 43210.", message: MESSAGE, open: [], basic: false };
  const fetch = vi.fn(async (_url: string, _init: RequestInit) =>
    gemini({ points: [{ topic: "features", text: "Customers can order online.", quote: "online ordering" }], questions: [{ topic: "budget", text: "What is your budget?" }] }),
  );
  vi.stubGlobal("fetch", fetch);
  const data = await (await plan(send(body))).json();
  expect(fetch.mock.calls[0][1].body).not.toMatch(/98765|me@shop/);
  expect(data).toMatchObject({ mode: "ai", points: [{ text: "Customers can order online.", quote: "online ordering" }], questions: [{ text: "What is your budget?" }] });

  vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 429 })));
  const basic = await (await plan(send(body))).json();
  expect(basic).toMatchObject({ mode: "basic", notice: expect.stringContaining("unavailable") });
  expect(basic.points.map((p: { text: string }) => p.text)).toEqual(["You want online ordering.", "Call me on +91 98765 43210"]);
  expect((await plan(send({ ...body, notes: "short" }))).status).toBe(400);
});

it("tidies the brief, hides contacts and says when the AI is unavailable", async () => {
  const lines = [
    { id: "a", topic: "features", text: "ppl order food online", label: "agreed" },
    { id: "b", topic: "responsibilities", text: "Send files to me@shop.in", label: "proposed" },
  ];
  const fetch = vi.fn(async (_url: string, _init: RequestInit) => gemini({ overview: "A website for ordering food.", lines: [{ id: "L1", text: "People order food online." }, { id: "L2", text: "Send files to ••••." }] }));
  vi.stubGlobal("fetch", fetch);
  expect(await (await brief(send({ lines }))).json()).toEqual({ overview: "A website for ordering food.", texts: { a: "People order food online." }, mode: "ai" });
  expect(fetch.mock.calls[0][1].body).not.toContain("me@shop");

  vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 503 })));
  expect(await (await brief(send({ lines }))).json()).toMatchObject({ mode: "basic", texts: {}, notice: expect.stringContaining("busy") });
  expect((await brief(send({ lines: [] }))).status).toBe(400);
});

it("reads a pasted reply without sending contacts, and still matches numbered answers when the AI fails", async () => {
  const body = { reply: "1. Yes\n2. Mail me@shop.com", items: [{ id: "a", text: "The website has a menu.", question: "" }, { id: "b", text: "", question: "How do we contact you?" }], basic: false };
  const fetch = vi.fn(async (_url: string, _init: RequestInit) => gemini({ answers: [{ id: "I2", agrees: false, quote: "Mail •••••••••••" }, { id: "I1", agrees: true, quote: "invented words" }] }));
  vi.stubGlobal("fetch", fetch);
  const read = await (await reply(send(body))).json();
  expect(fetch.mock.calls[0][1].body).not.toContain("me@shop.com");
  expect(read).toMatchObject({ mode: "ai", answers: [{ id: "b", right: false, quote: "Mail me@shop.com" }] });

  vi.stubGlobal("fetch", vi.fn(async () => gemini({ wrong: "shape" })));
  const basic = await (await reply(send(body))).json();
  expect(basic).toMatchObject({ mode: "basic", notice: expect.stringContaining("unavailable"), answers: [{ id: "a", right: true }, { id: "b", quote: "Mail me@shop.com" }] });
  expect((await reply(send({ ...body, reply: " " }))).status).toBe(400);
});
