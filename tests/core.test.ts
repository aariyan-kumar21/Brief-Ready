import { describe, expect, it } from "vitest";
import { basicPoints } from "@/lib/basic";
import { briefText, buildBrief, checklist } from "@/lib/brief";
import { basicAnswers, checkAnswers, summarise } from "@/lib/compare";
import { locate, maskContacts } from "@/lib/quotes";
import { buildPoints, checkPoint, pickQuestions } from "@/lib/review";
import type { RawPoint } from "@/lib/types";

const RESTAURANT = "Build a website where customers can order food.";
const raw = (p: Partial<RawPoint>): RawPoint => ({ topic: "features", text: "", status: "confirmed", quote: "", question: "", ...p });
const review = (message: string) => buildPoints(basicPoints(message), message);

describe("quote checker", () => {
  it("rejects invented quotes and partial words", () => {
    expect(checkPoint(raw({ text: "Online payment", quote: "pay online" }), RESTAURANT)).toBeNull();
    expect(locate("art", "Start now")).toBeNull();
    expect(locate("", RESTAURANT)).toBeNull();
  });
  it("ignores case, spacing and quote style, and returns the original wording", () => {
    const message = "We don’t  need\na Blog";
    const at = locate("don't need a blog", message)!;
    expect(message.slice(at.start, at.end)).toBe("don’t  need\na Blog");
  });
  it("replaces wording that goes beyond the quote", () => {
    expect(checkPoint(raw({ text: "Orders by WhatsApp", quote: "can order food" }), RESTAURANT)?.text).toBe("can order food");
    expect(checkPoint(raw({ topic: "pages", text: "10 pages", quote: "5 pages" }), "I need 5 pages")?.text).toBe("5 pages");
  });
  it("does not confirm negative, unsure or vague statements", () => {
    const status = (quote: string, message: string) => checkPoint(raw({ text: quote, quote }), message)?.status;
    expect(status("online payment", "There should be no online payment.")).toBe("unclear");
    expect(status("a blog", "Maybe a blog later")).toBe("unclear");
    expect(status("modern design", "I want a modern design")).toBe("unclear");
    expect(status("a shop", "I don't want a blog, just a shop")).toBe("confirmed");
  });
  it("masks contacts without moving the text", () => {
    const message = "Mail me@shop.com or +91 98765 43210 by 2026-01-20";
    const masked = maskContacts(message);
    expect(masked).toHaveLength(message.length);
    expect(masked).not.toMatch(/shop|98765/);
    expect(masked).toContain("2026-01-20");
  });
});

describe("review without AI", () => {
  it("handles the restaurant example", () => {
    const points = review(RESTAURANT);
    expect(points.filter((p) => p.status === "confirmed").map((p) => p.text)).toEqual(["a website"]);
    expect(points.filter((p) => p.status === "unclear").map((p) => p.quote)).toEqual(["can order food"]);
    expect(points.filter((p) => p.status === "missing")).toHaveLength(7);
    expect(pickQuestions(points)[0].text).toBe("How should customers order and pay?");
  });
  it("flags vague words from the problem statement", () => {
    const points = review("Build a modern website quickly");
    expect(points.filter((p) => p.status === "unclear").map((p) => p.quote)).toEqual(["quickly", "modern"]);
    expect(pickQuestions(points)).toHaveLength(5);
  });
  it("reads dates, budgets and page counts", () => {
    const found = review("I need a 5 page website ready by 20 January. Budget is ₹15,000.").filter((p) => p.status === "confirmed");
    expect(found.map((p) => p.quote)).toEqual(expect.arrayContaining(["5 page", "20 January", "₹15,000"]));
  });
  it("asks at most two questions per topic", () => {
    const topics = pickQuestions(review("App with login, booking, delivery and ordering")).map((q) => q.topic);
    expect(topics.filter((t) => t === "features")).toHaveLength(2);
  });
});

describe("guess check and brief", () => {
  const points = review(RESTAURANT);
  const questions = pickQuestions(points);
  const ids = questions.map((q) => q.id);
  const reply = "They should add items to a cart and pay online. Launch ASAP.";
  const answers = checkAnswers(
    ids,
    { results: [
      { id: ids[0], result: "different", quote: "add items to a cart and pay online" },
      { id: ids[1], result: "match", quote: "ASAP" },
      { id: ids[2], result: "match", quote: "five pages" },
    ] },
    reply,
  );

  it("adds up hours only for wrong guesses, and distrusts invented reply quotes", () => {
    const guesses = Object.fromEntries(ids.map((id) => [id, { text: "guess", hours: "20" }]));
    expect(summarise(questions, guesses, answers)).toEqual({ guessed: 5, wrong: 1, hours: 20 });
    expect(answers[2]).toEqual({ id: ids[2], result: "needs_review", said: "" });
  });
  it("lines up numbered replies", () => {
    expect(basicAnswers(["a", "b", "c"], "1. Cart\nand card\n2) 2-3 pages").map((a) => a.said)).toEqual(["Cart\nand card", "2-3 pages", ""]);
  });
  it("uses clear answers and keeps vague ones open", () => {
    const lines = buildBrief({ points, questions, answers, reply, edits: {}, added: [] });
    expect(lines.find((l) => l.topic === "features")).toMatchObject({ label: "answered", text: "add items to a cart and pay online" });
    expect(lines.find((l) => l.topic === "deadline")?.label).toBe("to_be_confirmed");
    expect(checklist(lines).map((l) => l.text)).toEqual(["add items to a cart and pay online", "a website"]);
  });
  it("marks edits and unsupported answers as not agreed", () => {
    const lines = buildBrief({
      points,
      questions,
      answers: [{ id: ids[0], result: "match", said: "Typed by freelancer" }],
      reply,
      edits: { "missing-budget": "₹20,000" },
      added: [],
    });
    expect(lines.find((l) => l.topic === "features")?.label).toBe("to_be_confirmed");
    expect(lines.find((l) => l.topic === "budget")?.label).toBe("proposed");
    expect(briefText(lines)).toContain("Budget: ₹20,000 (proposed, not agreed yet)");
  });
  it("keeps the question with a short answer, and leaves out refusals", () => {
    const brief = (said: string, result: "match" | "not_answered" = "match") =>
      buildBrief({ points, questions, answers: [{ id: ids[0], result, said }], reply: said, edits: {}, added: [] });
    const features = (lines: ReturnType<typeof brief>) => lines.find((l) => l.topic === "features")!;
    expect(features(brief("Online")).text).toBe("How should customers order and pay? Online");
    expect(features(brief("Pay online please", "not_answered")).label).toBe("to_be_confirmed");
    expect(checklist(brief("No")).map((l) => l.text)).toEqual(["a website"]);
  });
});
