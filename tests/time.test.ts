import { expect, it } from "vitest";
import { stageOf, newProject } from "@/components/project";
import { readTime, totalTime } from "@/lib/time";

it("adds typed estimates and extra hours without converting between units", () => {
  expect(totalTime(["3 weeks"], 6)).toBe("3 weeks 6 hours");
  expect(totalTime(["3 weeks", "2-3 weeks", "a month and 1 day", "ten working days"], 1)).toBe("1 month 6 weeks 11 days 1 hour");
  expect(totalTime(["1.5 weeks", "40 hrs", "2w", "5h"])).toBe("3.5 weeks 45 hours");
  expect(totalTime(["", "soon"])).toBe("");
});
it("does not guess a time it cannot read", () => {
  for (const text of ["", "soon", "20 January", "a week and a half", "40"]) expect(readTime(text), text).toBeNull();
});
it("knows which stage a client is in", () => {
  const p = newProject("A");
  expect(stageOf(p)).toBe(1);
  expect(stageOf({ ...p, messages: ["Hi"] })).toBe(2);
  expect(stageOf({ ...p, messages: ["Hi"], items: [], reviewed: true })).toBe(3);
  expect(stageOf({ ...p, messages: ["Hi"], items: [], reviewed: true, briefOpen: true })).toBe(4);
});
