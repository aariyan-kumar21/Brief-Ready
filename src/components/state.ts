import type { BriefLine } from "@/lib/brief";
import type { Answer, Guess, Mode, Question, Review } from "@/lib/types";

export type State = {
  step: number;
  message: string;
  basic: boolean;
  review: Review | null;
  questions: Question[];
  guesses: Record<string, Guess>;
  locked: boolean;
  reply: string;
  answers: Answer[];
  compareMode: Mode | null;
  edits: Record<string, string>;
  added: BriefLine[];
};

export const START: State = {
  step: 0,
  message: "",
  basic: false,
  review: null,
  questions: [],
  guesses: {},
  locked: false,
  reply: "",
  answers: [],
  compareMode: null,
  edits: {},
  added: [],
};

export type StepProps = { state: State; update: (change: Partial<State>) => void };

/** Posts JSON and returns the result, or throws an error whose message can be shown to the user. */
export async function post<T>(url: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new Error("Could not reach BriefReady. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error ?? "Something went wrong. Please try again.");
  return data;
}
