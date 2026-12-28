import type { BriefLine } from "@/lib/brief";
import { isClosed, type Brief } from "@/lib/document";
import type { Item, Plan, Review, Role } from "@/lib/types";
import { waitsFor } from "@/lib/understanding";

/** One client and everything that happens in their chat. */
export type Project = {
  id: string;
  name: string;
  draft: string;
  basic: boolean;
  messages: string[];
  review: Review | null;
  /** Everything the freelancer understood, in their own words. */
  notes: string;
  /** The notes as points and questions, which the freelancer checks before sending. */
  plan: Plan | null;
  /** The freelancer wants their notes split without AI. */
  planBasic: boolean;
  /** How long the freelancer needs to build it. The client sees this. */
  estimate: string;
  /** The understanding once it is sent. Null until then. */
  items: Item[] | null;
  reviewed: boolean;
  /** A copy the client is changing after sending. The freelancer keeps the sent version until the changes are sent. */
  revision: Item[] | null;
  /** The freelancer confirmed the details, which unlocks the brief. */
  confirmed: boolean;
  briefOpen: boolean;
  edits: Record<string, string>;
  added: BriefLine[];
  /** The finished brief, once the freelancer has created it. The client sees it when it is sent. */
  brief: Brief | null;
  /** The freelancer wants the brief without a summary. */
  spellOut: boolean;
  /** News each side has not opened yet. */
  alerts: Partial<Record<Role, string>>;
};

export type Update = (change: Partial<Project>) => void;
export type Tell = (to: Role, news: string) => void;
export const GAP = "\n\n";
export const OTHER: Record<Role, Role> = { client: "freelancer", freelancer: "client" };

/** Any change to the details closes the brief until the freelancer confirms them again. Their edits to it are kept. */
export const UNCONFIRMED = { confirmed: false, briefOpen: false };

export const newProject = (name: string): Project => ({
  id: crypto.randomUUID(),
  name,
  draft: "",
  basic: false,
  messages: [],
  review: null,
  notes: "",
  plan: null,
  planBasic: false,
  estimate: "",
  items: null,
  reviewed: false,
  revision: null,
  ...UNCONFIRMED,
  edits: {},
  added: [],
  brief: null,
  spellOut: false,
  alerts: {},
});

/** How far the project is, from 0 to 4, with what happens next and who does it. */
export function progress(p: Project): { done: number; next: string; turn: Role | "nobody" } {
  if (!p.messages.length) return { done: 0, next: "Waiting for a request", turn: "client" };
  if (!p.items) return { done: 1, next: "Your turn to write", turn: "freelancer" };
  if (!p.reviewed) return { done: 2, next: "Client is reviewing", turn: "client" };
  if (p.brief?.status === "confirmed") return { done: 4, next: "Ready to start", turn: "nobody" };
  if (isClosed(p.brief)) return { done: 3, next: "Client is checking the brief", turn: "client" };
  if (p.items.some((i) => waitsFor(i) === "freelancer")) return { done: 3, next: "Client asked for a change", turn: "freelancer" };
  if (p.items.some((i) => waitsFor(i) === "client")) return { done: 3, next: "Client is checking your changes", turn: "client" };
  if (!p.briefOpen) return { done: 3, next: "Ready to compare", turn: "freelancer" };
  return { done: 3, next: p.brief?.status === "changes" ? "Client asked for changes" : "Write the brief", turn: "freelancer" };
}
