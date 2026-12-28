import type { BriefLine } from "@/lib/brief";
import type { Extra, Guess, Item, Review, Role } from "@/lib/types";

/** One client and everything that happens in their chat. */
export type Project = {
  id: string;
  name: string;
  draft: string;
  basic: boolean;
  messages: string[];
  review: Review | null;
  /** The freelancer's understanding while it is being written. */
  guesses: Record<string, Guess>;
  extras: Extra[];
  /** The understanding once it is sent. Null until then. */
  items: Item[] | null;
  reviewed: boolean;
  briefOpen: boolean;
  edits: Record<string, string>;
  added: BriefLine[];
  /** News each side has not opened yet. */
  alerts: Partial<Record<Role, string>>;
};

export type Update = (change: Partial<Project>) => void;
export type Tell = (to: Role, news: string) => void;
export const GAP = "\n\n";
export const OTHER: Record<Role, Role> = { client: "freelancer", freelancer: "client" };

export const newProject = (name: string): Project => ({
  id: crypto.randomUUID(),
  name,
  draft: "",
  basic: false,
  messages: [],
  review: null,
  guesses: {},
  extras: [],
  items: null,
  reviewed: false,
  briefOpen: false,
  edits: {},
  added: [],
  alerts: {},
});

/** How far the project is, from 0 to 4, with what happens next and who does it. */
export function progress(p: Project): { done: number; next: string; turn: Role | "nobody" } {
  if (!p.messages.length) return { done: 0, next: "Waiting for a request", turn: "client" };
  if (!p.items) return { done: 1, next: "Your turn to write", turn: "freelancer" };
  if (!p.reviewed) return { done: 2, next: "Client is reviewing", turn: "client" };
  if (!p.briefOpen) return { done: 3, next: "Ready to compare", turn: "freelancer" };
  return { done: 4, next: "Brief is ready", turn: "nobody" };
}
