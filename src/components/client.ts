import { buildBrief, type BriefLine } from "@/lib/brief";
import { pickQuestions } from "@/lib/review";
import type { Answer, Guess, Mode, Review } from "@/lib/types";

export type Client = {
  id: string;
  name: string;
  draft: string;
  basic: boolean;
  /** Everything the client sent, in order. The review covers all of it joined together. */
  messages: string[];
  review: Review | null;
  guesses: Record<string, Guess>;
  locked: boolean;
  replies: string[];
  answers: Answer[];
  compareMode: Mode | null;
  edits: Record<string, string>;
  added: BriefLine[];
};

export type Update = (change: Partial<Client>) => void;
export const GAP = "\n\n";

export const newClient = (name: string): Client => ({
  id: crypto.randomUUID(),
  name,
  draft: "",
  basic: false,
  messages: [],
  review: null,
  guesses: {},
  locked: false,
  replies: [],
  answers: [],
  compareMode: null,
  edits: {},
  added: [],
});

export const questionsFor = (client: Client) => pickQuestions(client.review?.points ?? []);

export const briefFor = (client: Client) =>
  buildBrief({
    points: client.review?.points ?? [],
    questions: questionsFor(client),
    answers: client.answers,
    reply: client.replies.join(GAP),
    edits: client.edits,
    added: client.added,
  });

export function stage(client: Client) {
  if (!client.review) return "No request yet";
  if (!client.locked) return "Add your guesses";
  if (!client.answers.length) return "Waiting for reply";
  const open = briefFor(client).filter((l) => l.label === "to_be_confirmed").length;
  return open ? `${open} still open` : "Brief ready";
}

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
