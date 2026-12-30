import { expect, it } from "vitest";
import { stageOf } from "@/components/project";
import { sampleProject } from "@/components/sample";
import { buildBrief } from "@/lib/brief";
import { score } from "@/lib/understanding";

it("fills the Test Client up to stage 3 with clear, unclear and missing details", () => {
  const p = sampleProject();
  const texts = (status: string) => p.review!.points.filter((x) => x.status === status).map((x) => x.text);
  expect(texts("confirmed")).toEqual(["menu with photos and prices", "No blog", "website for my family restaurant", "ready before 20 February", "We will send the food photos and our logo", "budget is ₹40,000"]);
  expect(texts("unclear")).toEqual(["order food", "book a table", "modern", "small animations"]);
  expect(texts("missing")).toEqual(["Pages", "Definition of done", "Responsibilities"]);
  expect(stageOf(p)).toBe(3);
  expect(score(p.items!)).toEqual({ total: 10, right: 7, changed: 2, open: 1, hours: 15 });
  const open = buildBrief(p.items!, {}, []).filter((l) => l.label === "to_be_confirmed");
  expect(open.map((l) => l.about)).toEqual(["Do you already have an online payment account?"]);
});
