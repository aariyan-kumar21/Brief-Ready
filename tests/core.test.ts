import { describe, expect, it } from "vitest";
import { basicPoints } from "@/lib/basic";
import { buildBrief, checklist } from "@/lib/brief";
import { checkSummary, confirmBrief, documentText, makeBrief, sections } from "@/lib/document";
import { basicPlan, buildPlan } from "@/lib/plan";
import { locate, maskContacts } from "@/lib/quotes";
import { buildPoints, checkPoint, pickQuestions } from "@/lib/review";
import type { Item, RawPoint } from "@/lib/types";
import { answerRequests, applyRevision, clientWords, makeItems, openPoints, score, startRevision, waitsFor } from "@/lib/understanding";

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
  const PLAIN = { overview: "", texts: {}, mode: "basic" as const };
  const points = review(RESTAURANT);
  const [ordering, deadline, budget, extra] = ["point-0", "point-1", "question-0", "extra"];
  const items = makeItems(points, {
    points: [
      { id: ordering, topic: "features", text: "Customers order by WhatsApp" },
      { id: deadline, topic: "deadline", text: "Ready by the end of January" },
      { id: extra, topic: "features", text: "Photo gallery" },
      { id: "empty", topic: "features", text: "  " },
    ],
    questions: [
      { id: budget, topic: "budget", text: "What budget do you have for this project?" },
      { id: "ordering-question", topic: "features", text: "How should customers pay?" },
    ],
  }).map((i): Item => (i.id === ordering ? { ...i, hours: "20" } : i));
  /** Applies the client's review: a comment means "not quite", anything else is agreed. */
  const reviewed = (comments: Record<string, string>, change: Partial<Item> = {}) =>
    items.map((i): Item => {
      const said = comments[i.id];
      return said ? { ...i, verdict: "different", thread: [{ by: "client", text: said }], settled: 1, ...change } : { ...i, verdict: i.text ? "right" : undefined };
    });
  const line = (list: Item[], id: string) => buildBrief(list, {}, []).find((l) => l.id === id)!;

  it("sends points, questions and confirmed details, without empty lines", () => {
    expect(items.find((i) => i.id === budget)).toMatchObject({ text: "", question: "What budget do you have for this project?" });
    expect(items.some((i) => i.id === "empty")).toBe(false);
    expect(items.filter((i) => i.from === "client")).toMatchObject([{ text: "a website", verdict: "right" }]);
  });
  it("scores every point and question, but not details from the client's message", () => {
    const comments = { [ordering]: "Cart and online payment", [budget]: "₹20,000" };
    expect(score(reviewed(comments))).toEqual({ total: 5, right: 3, changed: 1, open: 1, hours: 20 });
    expect(score(reviewed(comments, { overruled: true }))).toEqual({ total: 5, right: 4, changed: 0, open: 1, hours: 0 });
  });
  it("uses the client's words, and keeps vague or missing answers open", () => {
    const list = reviewed({ [ordering]: "Cart and online payment", [deadline]: "As soon as possible" });
    expect(line(list, ordering)).toMatchObject({ label: "answered", text: "Cart and online payment" });
    expect(line(list, deadline)).toMatchObject({ label: "to_be_confirmed", quote: "As soon as possible" });
    expect(line(list, budget).label).toBe("to_be_confirmed");
    expect(line(list, extra).label).toBe("agreed");
  });
  it("ignores notes written after the review was sent", () => {
    const list = reviewed({ [ordering]: "Cart and online payment" }).map((i) => (i.id === ordering ? { ...i, thread: [...i.thread, { by: "client" as const, text: "Thanks!" }] } : i));
    expect(line(list, ordering).text).toBe("Cart and online payment");
  });
  it("keeps the question with a short answer, and leaves refusals out of the checklist", () => {
    expect(line(reviewed({ "ordering-question": "Online" }), "ordering-question").text).toBe("How should customers pay? Online");
    const names = (said: string) => checklist(buildBrief(reviewed({ [ordering]: said }), {}, [])).map((l) => l.text);
    expect(names("No")).toEqual(["Photo gallery", "a website"]);
    expect(names("Cart and card")).toContain("Cart and card");
    for (const said of ["There is no online payment for now.", "Skip the blog.", "The website should not have a login."]) expect(names(said)).not.toContain(said);
    expect(names("Order without an account")).toContain("Order without an account");
  });
  it("marks edits as proposed", () => {
    const lines = buildBrief(reviewed({}), { [budget]: "₹20,000" }, []);
    expect(lines.find((l) => l.id === budget)?.label).toBe("proposed");
    expect(documentText("Cafe", makeBrief(lines, buildBrief(reviewed({}), {}, []), PLAIN, "", null), "A website")).toContain("Budget: ₹20,000 (proposed, not agreed yet)");
  });
  it("turns a changed answer into a request the freelancer has to accept", () => {
    const sent = reviewed({ [ordering]: "Cart", [budget]: "₹20,000" }, { overruled: true });
    const edit = (list: Item[], id: string, text?: string) => applyRevision(list, startRevision(list).map((i) => (i.id === id ? { ...i, thread: text ? [{ by: "client", text }] : [] } : i)));
    const get = (list: Item[], id: string) => list.find((i) => i.id === id)!;
    expect(applyRevision(sent, startRevision(sent))).toEqual({ items: sent, changed: [] });

    const { items: asked, changed } = edit(sent, budget, "₹30,000");
    expect(changed.map((i) => i.id)).toEqual([budget]);
    expect(waitsFor(get(asked, budget))).toBe("freelancer");
    expect(line(asked, budget).text).toContain("₹20,000");
    expect(score(asked)).toMatchObject({ changed: 0 });

    const accepted = asked.map((i) => (i.id === budget ? { ...i, hours: "2", thread: answerRequests(i, "yes") } : i));
    expect(waitsFor(get(accepted, budget))).toBeUndefined();
    expect(line(accepted, budget)).toMatchObject({ text: "₹30,000", label: "agreed" });
    expect(score(accepted)).toMatchObject({ changed: 1, hours: 2 });

    // Asking again replaces the open request, and going back to the old answer removes it.
    expect(get(edit(asked, budget, "₹40,000").items, budget).thread.map((n) => n.text)).toEqual(["₹20,000", "₹40,000"]);
    expect(waitsFor(get(edit(asked, budget, "₹20,000").items, budget))).toBeUndefined();
    // A first answer and a removed answer count at once.
    expect(clientWords(get(edit(sent, "ordering-question", "By UPI").items, "ordering-question"))).toBe("By UPI");
    expect(line(edit(sent, budget).items, budget).label).toBe("to_be_confirmed");
  });
  it("adds an accepted extra comment to the answer instead of replacing it", () => {
    const list = reviewed({ [budget]: "Booking tables" }).map((i): Item => (i.id === budget ? { ...i, thread: [...i.thread, { by: "client", text: "also order food" }] } : i));
    expect(list.filter((i) => waitsFor(i) === "freelancer")).toHaveLength(1);
    expect(line(list.map((i) => (i.id === budget ? { ...i, thread: answerRequests(i, "yes") } : i)), budget).text).toBe("Booking tables. also order food");
  });
  it("uses a suggested change only after the client agrees", () => {
    const suggest = (answer?: "yes" | "no") =>
      reviewed({ [ordering]: "Single page" }).map((i) => (i.id === ordering ? { ...i, thread: [...i.thread, { by: "freelancer" as const, text: "Several pages", answer }] } : i));
    expect(suggest().filter((i) => waitsFor(i) === "client").map((i) => i.id)).toEqual([ordering]);
    expect(line(suggest(), ordering)).toMatchObject({ text: "Single page", label: "answered" });
    expect(line(suggest("no"), ordering)).toMatchObject({ text: "Single page", label: "answered" });
    expect(line(suggest("yes"), ordering)).toMatchObject({ text: "Several pages", label: "agreed" });

    // A newer answer from the client waits until the freelancer accepts it.
    const sent = suggest("yes");
    const { items: next } = applyRevision(sent, startRevision(sent).map((i) => (i.id === ordering ? { ...i, thread: [{ by: "client", text: "Two pages" }] } : i)));
    expect(line(next, ordering).text).toBe("Several pages");
    expect(line(next.map((i) => (i.id === ordering ? { ...i, thread: answerRequests(i, "yes") } : i)), ordering).text).toBe("Two pages");
  });
  it("shows topics nobody raised as still to be confirmed", () => {
    const lines = buildBrief(reviewed({}), {}, []);
    expect(lines.filter((l) => l.id.startsWith("open-")).map((l) => l.topic)).toEqual(["pages", "content", "design", "done", "responsibilities"]);
    expect(lines.filter((l) => l.topic === "budget")).toHaveLength(1);
    expect(documentText("Cafe", makeBrief(lines, lines, PLAIN, "3 weeks", null), "A website")).toContain("Time to build: 3 weeks");
  });
  it("sorts the brief into parts and asks the client only about proposed changes", () => {
    const list = reviewed({ [ordering]: "Cart and online payment", [budget]: "₹20,000", "ordering-question": "No online payment" });
    const base = buildBrief(list, {}, []);
    const lines = buildBrief(list, { [budget]: "₹25,000" }, [{ id: "new", topic: "pages", text: "Events page", label: "proposed" }]);
    const brief = makeBrief(lines, base, PLAIN, "3 weeks", null);
    const part = (b: typeof brief, title: string) => sections(b).find((s) => s.title === title)?.rows.map((r) => r.id);
    expect(part(brief, "Changes to approve")).toEqual([budget, "new"]);
    expect(brief.entries.find((e) => e.id === budget)!.before).toContain("₹20,000");
    expect(part(brief, "Deliverables checklist")).toContain(ordering);
    expect(part(brief, "Not included")).toEqual(["ordering-question"]);

    // An accepted change is not asked again, unless its text changes.
    const answered = { ...brief, entries: brief.entries.map((e) => (e.id === "new" ? { ...e, ok: true } : e)) };
    expect(part(makeBrief(lines, base, PLAIN, "", answered), "Changes to approve")).toEqual([budget]);
    expect(part(makeBrief(lines.map((l) => (l.id === "new" ? { ...l, text: "Shop page" } : l)), base, PLAIN, "", answered), "Changes to approve")).toEqual([budget, "new"]);

    const done = confirmBrief(brief);
    expect(part(done, "Changes to approve")).toBeUndefined();
    expect(sections(done)[0].facts).toContainEqual({ name: "Budget", text: "₹25,000" });
  });
  it("treats a correction that starts with No as something the client wants", () => {
    const says = (text: string, question = "") => {
      const item = { id: "x", topic: "features" as const, from: "freelancer" as const, question, text: question ? "" : "Orders on WhatsApp", hours: "", verdict: "different" as const, thread: [{ by: "client" as const, text }], drafts: { client: "", freelancer: "" }, settled: 1 };
      const list = sections(makeBrief(buildBrief([item], {}, []), [], PLAIN, "", null));
      return list.find((s) => s.rows.some((r) => r.id === "x"))!;
    };
    for (const text of ["No, a cart and payment on the website", "No, a cart, not WhatsApp"]) expect(says(text).title).toBe("Deliverables checklist");
    expect(says("No, a cart and payment on the website").rows[0].text).toBe("a cart and payment on the website");
    for (const text of ["No, that is not needed", "No, thanks", "No orders at all"]) expect(says(text).title).toBe("Not included");
    expect(says("No, maybe next year", "Do you need a blog?").title).not.toBe("Deliverables checklist");
  });
  it("keeps the AI's wording only when no number or no was changed", () => {
    const l = (id: string, text: string, quote?: string) => ({ id, topic: "features" as const, text, label: "answered" as const, quote });
    const lines = [l("a", "we need 5 pages"), l("b", "no blog pls"), l("c", "Which 2 dates? 20 feb", "20 feb"), l("d", "orders on whatsapp")];
    const raw = (texts: string[], overview = "") => ({ overview, lines: texts.map((text, i) => ({ id: `L${i + 1}`, text })) });
    expect(checkSummary(raw(["The website has 5 pages.", "No blog.", "20 February.", "Customers order through WhatsApp."], "A site with 5 pages."), lines)).toEqual({
      overview: "A site with 5 pages.",
      texts: { a: "The website has 5 pages.", b: "No blog.", c: "20 February.", d: "Customers order through WhatsApp." },
    });
    expect(checkSummary(raw(["The website has 8 pages.", "A blog.", "February.", "No orders on WhatsApp."], "A site with 9 pages."), lines)).toEqual({ overview: "", texts: {} });
  });
  it("never swaps the client and the freelancer", () => {
    const kept = (words: string, text: string, by?: "client" | "freelancer", question?: string) =>
      "x" in checkSummary({ overview: "", lines: [{ id: "L1", text }] }, [{ id: "x", topic: "responsibilities", text: words, label: "answered", quote: words, question, by }]).texts;
    const said = "You buy the domain, we pay for it";
    expect(kept(said, "The freelancer buys the domain, and the client pays for it.", "client")).toBe(true);
    expect(kept(said, "The client buys the domain, and the freelancer pays for it.", "client")).toBe(false);
    expect(kept(said, "The client buys the domain.", "client")).toBe(false);
    expect(kept(said, "The client buys the domain, and the freelancer pays for it.", "freelancer")).toBe(true);
    expect(kept("Text with prices. You update it.", "The menu is text with prices, and the client updates it.", "client")).toBe(false);
    expect(kept("Text with prices. You update it.", "The menu is text with prices, and the freelancer updates it.", "client")).toBe(true);
    // Nobody is named, or nobody knows who wrote it, so naming someone would be a guess.
    expect(kept("photos on Monday", "The client sends the photos on Monday.", "client")).toBe(false);
    expect(kept(said, "The freelancer buys the domain, and the client pays for it.")).toBe(false);
    expect(kept("we need a menu page", "The website has a menu page.", "client")).toBe(true);
    expect(kept("Yes, on Monday please", "The client sends the photos on Monday.", "client", "Will you send the photos?")).toBe(true);
    expect(checkSummary({ overview: "The client buys the domain.", lines: [] }, []).overview).toBe("");
  });
  it("remembers who wrote each line of the brief", () => {
    const by = (item: Partial<Item>, edits = {}) => buildBrief([{ id: "x", topic: "content", question: "", from: "freelancer", text: "", hours: "", thread: [], drafts: { client: "", freelancer: "" }, settled: 0, ...item }], edits, []).find((l) => l.id === "x")!.by;
    const answer = { question: "Who writes the menu text?", thread: [{ by: "client" as const, text: "You write all of it" }], settled: 1 };
    expect(by(answer)).toBe("client");
    expect(by({ text: "You send the photos", verdict: "right" })).toBe("freelancer");
    expect(by({ from: "client", text: "We send the photos", verdict: "right" })).toBe("client");
    expect(by(answer, { x: "You write some of it" })).toBeUndefined();
  });
});

describe("summary of the freelancer's notes", () => {
  const open = openPoints(review(RESTAURANT));
  const notes = "I think you want online ordering. We don't need a blog. It will take 5 pages.";
  const plan = (points: { text: string; quote: string }[], questions: string[] = []) =>
    buildPlan({ points: points.map((p) => ({ topic: "features", ...p })), questions: questions.map((text) => ({ topic: "features", text })) }, notes, open);

  it("goes back to the freelancer's words when a number or a no is changed", () => {
    expect(plan([{ text: "The website has 8 pages.", quote: "5 pages" }]).points[0].text).toBe("5 pages");
    expect(plan([{ text: "The website has a blog.", quote: "don't need a blog" }]).points[0].text).toBe("don't need a blog");
    expect(plan([{ text: "The website has no blog.", quote: "don't need a blog" }]).points[0].text).toBe("The website has no blog.");
  });
  it("keeps a point without a matching quote, but drops one with an invented number", () => {
    expect(plan([{ text: "Customers can order online.", quote: "ordering online" }]).points).toMatchObject([{ text: "Customers can order online.", quote: undefined }]);
    expect(plan([{ text: "It costs 900.", quote: "costs 900" }]).points).toEqual([]);
  });
  it("adds questions for gaps the notes did not cover, up to five", () => {
    const { questions } = plan([{ text: "Customers order online.", quote: "online ordering" }], ["How should they pay?"]);
    expect(questions).toHaveLength(5);
    expect(questions[0].text).toBe("How should they pay?");
    expect(questions.slice(1).some((q) => q.topic === "features")).toBe(false);
  });
  it("works without AI", () => {
    const raw = basicPlan("- Home and menu page\n- No blog\nDo you have a logo? Budget is ₹20,000.");
    expect(raw.points.map((p) => p.text)).toEqual(["Home and menu page", "No blog", "Budget is ₹20,000."]);
    expect(raw.questions.map((q) => q.text)).toEqual(["Do you have a logo?"]);
  });
});
