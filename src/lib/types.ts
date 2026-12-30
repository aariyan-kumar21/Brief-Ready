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

/** What the AI or the basic check makes of the freelancer's notes, before plan.ts has checked it. */
export const RawPlan = z.object({
  points: z.array(z.object({ topic: z.enum(TOPIC_KEYS), text: z.string(), quote: z.string() })),
  questions: z.array(z.object({ topic: z.enum(TOPIC_KEYS), text: z.string() })),
});
export type RawPlan = z.infer<typeof RawPlan>;

/** One thing the freelancer understood. `quote` is the part of their notes it came from. */
export type PlanPoint = Question & { quote?: string };
/** The summary of the freelancer's notes. `request` and `notes` are the texts it was made from. */
export type Plan = { request: string; notes: string; points: PlanPoint[]; questions: Question[]; mode: Mode; notice?: string };

/** The AI's wording for the final brief, before document.ts has checked it. */
export const RawBrief = z.object({ overview: z.string(), lines: z.array(z.object({ id: z.string(), text: z.string() })) });

/** Which part of a pasted reply answers which line, before reply.ts has checked it. */
export const RawReply = z.object({ answers: z.array(z.object({ id: z.string(), agrees: z.boolean(), quote: z.string() })) });
/** `quote` is the client's own words, starting at `start` in their reply. */
export type ReplyAnswer = { id: string; right: boolean; quote: string; start: number };
export type Reply = { reply: string; answers: ReplyAnswer[]; mode: Mode; notice?: string };

export type Role = "client" | "freelancer";
/** `answer` is what the other side said to a change. `whole` means the text replaces the old answer instead of adding to it. */
export type Note = { by: Role; text: string; answer?: "yes" | "no"; whole?: boolean };

/** One thing the client reviews: a detail they gave, a guess by the freelancer, or an open question. */
export type Item = {
  id: string;
  topic: Topic;
  /** Who the detail came from. Only the freelancer's own points are scored. */
  from: Role;
  question: string;
  /** Empty when the freelancer is only asking. */
  text: string;
  /** Extra time the freelancer needs because of a change. Never shown to the client. */
  hours: string;
  quote?: string;
  verdict?: "right" | "different";
  thread: Note[];
  drafts: Record<Role, string>;
  /** How many notes existed when the review was sent. Later notes are changes one side asks for, which count only once the other side agrees. */
  settled: number;
  /** The freelancer decided a comment does not count as a wrong guess. */
  overruled?: boolean;
};

export const MAX_TEXT = 6000;
export const ReviewInput = z.object({ message: z.string().trim().min(10).max(MAX_TEXT), basic: z.boolean() });

const OpenPoint = z.object({ id: z.string(), topic: z.enum(TOPIC_KEYS), text: z.string().max(MAX_TEXT), status: z.enum(["unclear", "missing"]), question: z.string().max(1000) });
export type OpenPoint = z.infer<typeof OpenPoint>;
export const PlanInput = z.object({ notes: z.string().trim().min(10).max(MAX_TEXT), message: z.string().max(MAX_TEXT), open: z.array(OpenPoint).max(60), asked: z.array(z.string().max(1000)).max(20).default([]), basic: z.boolean() });
export const ReplyInput = z.object({
  reply: z.string().trim().min(1).max(MAX_TEXT),
  items: z.array(z.object({ id: z.string(), text: z.string().max(1000), question: z.string().max(1000) })).min(1).max(100),
  basic: z.boolean(),
});
export const BriefInput = z.object({
  lines: z
    .array(z.object({ id: z.string(), topic: z.enum(TOPIC_KEYS), text: z.string().min(1).max(MAX_TEXT), label: z.enum(["confirmed", "agreed", "answered", "proposed"]), quote: z.string().max(MAX_TEXT).optional(), question: z.string().max(MAX_TEXT).optional(), by: z.enum(["client", "freelancer"]).optional() }))
    .min(1)
    .max(100),
});
