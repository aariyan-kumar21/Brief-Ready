import { z } from "zod";

// Order matters: the first topics cost the most rework when guessed wrong, so they are asked first.
export const TOPICS = {
  features: { label: "Features", question: "What should people be able to do with it?" },
  deliverable: { label: "Deliverable", question: "What exactly should I deliver?" },
  deadline: { label: "Deadline", question: "What date do you need this finished by?" },
  pages: { label: "Pages", question: "Which pages or sections do you need?" },
  content: { label: "Content", question: "Who will provide the text, photos and logo?" },
  budget: { label: "Budget", question: "What budget do you have for this project?" },
  design: { label: "Design", question: "Can you share examples of designs you like?" },
  done: { label: "Definition of done", question: "How will we agree that the work is finished?" },
  responsibilities: { label: "Responsibilities", question: "Who will arrange the domain, hosting and accounts?" },
  constraints: { label: "Constraints", question: "Are there any limits or rules I must follow?" },
} as const;

export type Topic = keyof typeof TOPICS;
export const TOPIC_KEYS = Object.keys(TOPICS) as [Topic, ...Topic[]];

/** What the AI or the basic check suggests. It is never trusted until review.ts has checked it. */
export const RawPoint = z.object({
  topic: z.enum(TOPIC_KEYS),
  text: z.string(),
  status: z.enum(["confirmed", "unclear"]),
  quote: z.string(),
  question: z.string(),
});
export const RawReview = z.object({ points: z.array(RawPoint) });
export type RawPoint = z.infer<typeof RawPoint>;

export const RawComparison = z.object({
  results: z.array(
    z.object({ id: z.string(), result: z.enum(["match", "different", "not_answered"]), quote: z.string() }),
  ),
});
export type RawComparison = z.infer<typeof RawComparison>;

export type Point = {
  id: string;
  topic: Topic;
  text: string;
  status: "confirmed" | "unclear" | "missing";
  question: string;
  /** Exact slice of the client's message, starting at `start`. Absent when missing. */
  quote?: string;
  start?: number;
  reason?: string;
  edited?: boolean;
};

export type Mode = "ai" | "basic";
export type Review = { message: string; points: Point[]; mode: Mode; notice?: string };
export type Question = { id: string; topic: Topic; text: string };
export type Guess = { text: string; hours: string };
export type Answer = { id: string; result: "match" | "different" | "not_answered" | "needs_review"; said: string };

export const MAX_TEXT = 6000;
export const ReviewInput = z.object({ message: z.string().trim().min(10).max(MAX_TEXT), basic: z.boolean() });
export const CompareInput = z.object({
  reply: z.string().trim().min(1).max(MAX_TEXT),
  basic: z.boolean(),
  questions: z
    .array(z.object({ id: z.string().max(60), text: z.string().max(500), guess: z.string().max(500) }))
    .min(1)
    .max(5),
});
