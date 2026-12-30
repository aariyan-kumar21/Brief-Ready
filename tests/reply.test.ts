import { describe, expect, it } from "vitest";
import { applyReply, basicReply, checkReply, replyMessage } from "@/lib/reply";
import type { Item } from "@/lib/types";
import { score } from "@/lib/understanding";
import { buildBrief } from "@/lib/brief";

const item = (id: string, text: string, question = ""): Item => ({ id, topic: "features", from: "freelancer", text, question, hours: "", thread: [], drafts: { client: "", freelancer: "" }, settled: 0 });
const items = [item("order", "Customers order through WhatsApp."), item("blog", "There is no blog."), item("pages", "The website has 5 pages."), item("menu", "", "Who writes the menu?")];
const check = (reply: string, ...answers: [id: string, agrees: boolean, quote: string][]) => checkReply({ answers: answers.map(([id, agrees, quote]) => ({ id, agrees, quote })) }, reply, items).map((a) => [a.id, a.right, a.quote]);

describe("pasted reply", () => {
  it("only accepts the client's own words", () => {
    const reply = "No, I want a cart. We write the menu";
    expect(check(reply, ["I1", false, "I want a cart"], ["I4", false, "we write the menu"], ["I3", true, "5 pages is fine"], ["I9", false, "a cart"])).toEqual([["order", false, "I want a cart"], ["menu", false, "We write the menu"]]);
  });
  it("does not accept a yes that changes the point", () => {
    for (const reply of ["Yes, but by phone too", "Not right", "Yes I think so, maybe", "Yes, with 3 buttons"]) expect(check(reply, ["I1", true, reply.split(",")[0]]), reply).toEqual([]);
    const both = "1 and 2 are right";
    expect(check(both, ["I1", true, both], ["I2", true, both], ["I3", true, both]).map(([id]) => id)).toEqual(["order", "blog"]);
    expect(check("Yes 5 pages", ["I3", true, "Yes 5 pages"])).toEqual([["pages", true, "Yes 5 pages"]]);
    expect(check("Right, no blog", ["I2", true, "Right, no blog"])).toEqual([["blog", true, "Right, no blog"]]);
  });
  it("matches numbered answers without AI", () => {
    const read = (reply: string) => checkReply(basicReply(reply, items), reply, items).map((a) => [a.id, a.right, a.quote]);
    expect(read("1. No, a cart and online payment\n2) ok\n3 - yes, that's right!\n4: We do")).toEqual([["order", false, "No, a cart and online payment"], ["blog", true, "ok"], ["pages", true, "yes, that's right"], ["menu", false, "We do"]]);
    expect(read("All good, thanks")).toEqual([]);
    expect(replyMessage(items, "3 weeks")).toContain("1. Customers order through WhatsApp. Is that right?\n2. There is no blog.");
  });
  it("keeps anything the client did not answer open", () => {
    const done = applyReply(items, [{ id: "order", right: false, quote: "a cart", start: 0 }, { id: "blog", right: true, quote: "ok", start: 9 }]);
    expect(score(done)).toMatchObject({ total: 4, right: 1, changed: 1, open: 2 });
    const labels = Object.fromEntries(buildBrief(done, {}, []).map((l) => [l.id, l.label]));
    expect(buildBrief(done, {}, []).find((l) => l.id === "pages")?.about).toBe("The website has 5 pages.");
    expect(labels).toMatchObject({ order: "answered", blog: "agreed", pages: "to_be_confirmed", menu: "to_be_confirmed" });
  });
});
