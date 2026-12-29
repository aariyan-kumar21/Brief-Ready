import { describe, expect, it } from "vitest";
import { buildBrief } from "@/lib/brief";
import { CHECKLISTS, findKind, keepFitting, KINDS, suggest } from "@/lib/checklists";
import { makeItems } from "@/lib/understanding";
import { KIND_SAMPLES, SAMPLES } from "./messages";

const names = (message: string) => suggest(message, findKind(message)).map((s) => s.name);

describe("business checklists, without AI", () => {
  it("finds the kind of business and never suggests what the client already said", () => {
    for (const { message, kind, said } of SAMPLES) {
      const left = names(message);
      if (!kind) expect(left, message).toEqual([]);
      else {
        expect(findKind(message), message).toBe(kind);
        expect(CHECKLISTS[findKind(message)].items.map((i) => i.name).filter((n) => !left.includes(n)).sort(), message).toEqual([...said].sort());
      }
    }
  });
  it("knows the kind of business in messages written in many ways", () => {
    expect(KIND_SAMPLES.filter(([kind, message]) => findKind(message) !== kind)).toEqual([]);
  });
  it("gives every suggestion its own id", () => {
    const ids = KINDS.flatMap((k) => suggest("", k).map((s) => s.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("drops a picked question once the client mentions it", () => {
    const asks = suggest("Website for my cafe", "restaurant").slice(0, 2);
    expect(keepFitting(asks, "Website for my cafe with a menu", "restaurant")).toEqual(asks.slice(1));
  });
  it("keeps a suggestion out of the brief until the client answers it", () => {
    const [ask] = suggest("Website for my cafe", "restaurant");
    const [item] = makeItems([], { points: [], questions: [ask] });
    const line = (i: typeof item) => buildBrief([i], {}, []).find((l) => l.id === ask.id);
    expect(line(item)).toBeUndefined();
    expect(line({ ...item, thread: [{ by: "client", text: "A page with prices" }], settled: 1 })).toMatchObject({ text: "A page with prices", label: "answered" });
  });
});
