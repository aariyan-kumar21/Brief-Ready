import { suggest } from "@/lib/checklists";
import { buildPoints } from "@/lib/review";
import type { Item, PlanPoint, Question, RawPoint } from "@/lib/types";
import { makeItems } from "@/lib/understanding";
import { newProject, type Project } from "./project";

const MESSAGE = `Hi! I need a website for my family restaurant in Bangalore. People should be able to order food and book a table. Please show our menu with photos and prices.

I want a modern look, maybe with small animations. We will send the food photos and our logo. My budget is ₹40,000 and it must be ready before 20 February. No blog please.`;

const point = (topic: RawPoint["topic"], text: string, quote: string, question = ""): RawPoint => ({ topic, text, quote, question, status: question ? "unclear" : "confirmed" });
const REQUEST: RawPoint[] = [
  point("deliverable", "website for my family restaurant", "website for my family restaurant"),
  point("features", "menu with photos and prices", "menu with photos and prices"),
  point("features", "No blog", "No blog"),
  point("content", "We will send the food photos and our logo", "We will send the food photos and our logo"),
  point("budget", "budget is ₹40,000", "budget is ₹40,000"),
  point("deadline", "ready before 20 February", "ready before 20 February"),
  point("features", "order food", "order food", "How should customers order and pay?"),
  point("features", "book a table", "book a table", "How should customers book a table?"),
  point("design", "modern", "modern", "Which colours and style do you mean by modern?"),
  point("design", "small animations", "small animations", "Where would you like animations, if anywhere?"),
];

const NOTES = `I think you want a website with 5 pages: Home, Menu, About us, Gallery and Contact.
The menu is sorted into starters, main dishes and desserts.
Customers order food through a WhatsApp button.
Customers book a table with a short form, and you confirm it by phone.
Modern means dark colours with large food photos.
Small animations only on the home page.
You did not tell me who arranges the domain and hosting, how we decide the work is finished, or if you already have an online payment account.`;

/** What the freelancer understood, with the client's answer. No answer means "Yes, that's right" for a point, and still open for a question. */
const POINTS: (PlanPoint & { answer?: string; hours?: string })[] = [
  { id: "point-0", topic: "pages", text: "The website has 5 pages: Home, Menu, About us, Gallery and Contact." },
  { id: "point-1", topic: "features", text: "The menu is sorted into starters, main dishes and desserts." },
  { id: "point-2", topic: "features", text: "Customers order food through a WhatsApp button.", answer: "I want a cart on the website where customers pay by UPI or card. WhatsApp is only for questions.", hours: "12" },
  { id: "point-3", topic: "features", text: "Customers book a table with a short form, and you confirm it by phone." },
  { id: "point-4", topic: "design", text: "The website has dark colours with large food photos.", answer: "Light colours please, like cream and green. Keep the large food photos.", hours: "3" },
  { id: "point-5", topic: "design", text: "Small animations are used only on the home page." },
];
const QUESTIONS: (Question & { answer?: string })[] = [
  { id: "question-0", topic: "responsibilities", text: "Who will arrange the domain and hosting?", answer: "You arrange both, and we pay for them." },
  { id: "question-1", topic: "done", text: "How will we decide that the work is finished?", answer: "When one test order and one test booking both work on our phones." },
  { id: "question-2", topic: "responsibilities", text: "Do you already have an online payment account?" },
];
const HOURS = "Open every day from 11 am to 11 pm. We will send the address, and yes, please add a map.";

/** A client filled in up to stage 3, so a first visitor can read every stage and finish the brief. It is made by the same code that checks real requests. */
export function sampleProject(): Project {
  const review = { message: MESSAGE, points: buildPoints(REQUEST, MESSAGE), mode: "basic" as const };
  const asks = suggest(MESSAGE, "restaurant").filter((s) => s.name === "Opening hours and location").map(({ id, topic, text }) => ({ id, topic, text }));
  const plan = { request: MESSAGE, notes: NOTES, points: POINTS.map(({ id, topic, text }) => ({ id, topic, text })), questions: QUESTIONS.map(({ id, topic, text }) => ({ id, topic, text })), mode: "basic" as const };
  const items = makeItems(review.points, { points: plan.points, questions: [...plan.questions, ...asks] }).map((item): Item => {
    if (item.from === "client") return item;
    const answer = asks.some((a) => a.id === item.id) ? HOURS : [...POINTS, ...QUESTIONS].find((a) => a.id === item.id)?.answer;
    if (!answer) return item.text ? { ...item, verdict: "right" } : item;
    return { ...item, verdict: "different", thread: [{ by: "client", text: answer }], settled: 1, hours: POINTS.find((p) => p.id === item.id)?.hours ?? "" };
  });
  return { ...newProject("Test Client"), messages: [MESSAGE], review, asks, notes: NOTES, plan, estimate: "3 weeks", items, reviewed: true };
}
