import { describe, expect, it } from "vitest";
import { basicPoints } from "@/lib/basic";
import { briefText, buildBrief, checklist } from "@/lib/brief";
import { locate, maskContacts } from "@/lib/quotes";
import { buildPoints, checkPoint, pickQuestions } from "@/lib/review";
import type { Item, RawPoint } from "@/lib/types";
import { makeItems, score } from "@/lib/understanding";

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

describe("client review and brief", () => {
  const points = review(RESTAURANT);
  const [ordering, deadline] = pickQuestions(points).map((q) => q.id);
  const items = makeItems(
    points,
    { [ordering]: { text: "Orders by WhatsApp", hours: "20" }, [deadline]: { text: "End of January", hours: "5" }, "missing-budget": { text: "  ", hours: "9" } },
    [{ id: "extra", topic: "features", text: "Photo gallery", hours: "3" }, { id: "empty", topic: "features", text: "", hours: "" }],
  );
  /** Applies the client's review: a comment means "not quite", anything else is agreed. */
  const reviewed = (comments: Record<string, string>, change: Partial<Item> = {}) =>
    items.map((i): Item => {
      const said = comments[i.id];
      return said ? { ...i, verdict: "different", thread: [{ by: "client", text: said }], settled: 1, ...change } : { ...i, verdict: i.text ? "right" : undefined };
    });
  const line = (list: Item[], id: string) => buildBrief(list, {}, []).find((l) => l.id === id)!;

  it("sends guesses, extras and confirmed details, and asks about the rest", () => {
    expect(items.find((i) => i.id === "missing-budget")).toMatchObject({ text: "", question: "What budget do you have for this project?" });
    expect(items.some((i) => i.id === "empty")).toBe(false);
    expect(items.filter((i) => i.from === "client")).toMatchObject([{ text: "a website", verdict: "right" }]);
  });
  it("scores only the freelancer's guesses", () => {
    const comments = { [ordering]: "Cart and online payment", "missing-budget": "₹20,000" };
    expect(score(reviewed(comments))).toEqual({ total: 3, right: 2, wrong: 1, hours: 20 });
    expect(score(reviewed(comments, { overruled: true }))).toEqual({ total: 3, right: 3, wrong: 0, hours: 0 });
  });
  it("uses the client's words, and keeps vague or missing answers open", () => {
    const list = reviewed({ [ordering]: "Cart and online payment", [deadline]: "As soon as possible" });
    expect(line(list, ordering)).toMatchObject({ label: "answered", text: "Cart and online payment" });
    expect(line(list, deadline)).toMatchObject({ label: "to_be_confirmed", quote: "As soon as possible" });
    expect(line(list, "missing-budget").label).toBe("to_be_confirmed");
    expect(line(list, "extra").label).toBe("agreed");
  });
  it("ignores notes written after the review was sent", () => {
    const list = reviewed({ [ordering]: "Cart and online payment" }).map((i) => (i.id === ordering ? { ...i, thread: [...i.thread, { by: "client" as const, text: "Thanks!" }] } : i));
    expect(line(list, ordering).text).toBe("Cart and online payment");
  });
  it("keeps the question with a short answer, and leaves refusals out of the checklist", () => {
    expect(line(reviewed({ [ordering]: "Online" }), ordering).text).toBe("How should customers order and pay? Online");
    const names = (said: string) => checklist(buildBrief(reviewed({ [ordering]: said }), {}, [])).map((l) => l.text);
    expect(names("No")).toEqual(["Photo gallery", "a website"]);
    expect(names("Cart and card")).toContain("Cart and card");
  });
  it("marks edits as proposed", () => {
    const lines = buildBrief(reviewed({}), { "missing-budget": "₹20,000" }, []);
    expect(lines.find((l) => l.id === "missing-budget")?.label).toBe("proposed");
    expect(briefText(lines)).toContain("Budget: ₹20,000 (proposed, not agreed yet)");
  });
});
