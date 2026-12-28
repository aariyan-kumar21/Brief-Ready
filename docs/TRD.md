# BriefReady: Technical Requirements (TRD)

Related: [PRD](PRD.md) | [Design](Design.md) | [Implementation plan](Implementation-Plan.md)

**Main rule:** the AI suggests, code checks, and the freelancer decides.

## 1. Stack

| Part | Choice | Reason |
|---|---|---|
| Website and server | Next.js 16, React 19, TypeScript | One codebase, and the API key stays on the server |
| Validation | Zod 4 | Rejects badly formed input and AI output |
| AI | Google Gemini, free tier only | Free of charge and supports structured JSON |
| Styling | Plain CSS with variables | The final UI can replace it without touching the logic |
| Tests | Vitest | Fast checks of the core rules |
| Hosting | Vercel | Simple public deployment |
| Database | None in Round 2, Supabase in Round 3 | Only the client link needs storage |

## 2. Architecture

```text
Browser (dashboard, clients saved in this browser)
   |
   |-- POST /api/review ---> mask contacts -> Gemini -> Zod -> quote checker -> gap checklist
   |                                            |
   |                                            '-- on failure: basic check (no AI)
   |
   '-- POST /api/compare --> mask contacts -> Gemini -> Zod -> quote checker
                                                |
                                                '-- on failure: freelancer compares by hand
```

The brief and hour totals are calculated in the browser by plain functions, without AI.

### Files

```text
src/app/page.tsx               The dashboard, client list, overview and saving
src/app/globals.css            All colours, sizes and layout
src/app/api/review/route.ts    Review endpoint
src/app/api/compare/route.ts   Comparison endpoint
src/components/                The chat, its cards, the brief panel and shared buttons
src/lib/types.ts               Topics, shared types and Zod schemas
src/lib/quotes.ts              Quote checker, vague words and contact masking
src/lib/review.ts              Turns suggestions into a safe review and picks questions
src/lib/basic.ts               Review without AI
src/lib/compare.ts             Guess comparison and hours at risk
src/lib/brief.ts               Builds and exports the brief
src/lib/gemini.ts              The only file that calls Gemini
src/lib/limit.ts               Requests allowed per visitor
tests/                         Automated tests
```

## 3. Gemini, free tier only

Checked in Google's documentation on 28 December 2026:

| Model | Free tier | Use |
|---|---|---|
| `gemini-3.8-flash` | Yes | Third attempt |
| `gemini-helium` | Yes | Not used. It was overloaded during testing. |
| `gemini-3.5-flash-lite` | Yes | First choice, with one retry |
| `gemini-4-carbon`, `gemini-4-neon` | **No** | Blocked |

**Rules**

- The code accepts contains a fixed list of free models. The model cannot be changed by a setting or a request.
- **Code cannot guarantee zero cost by itself.** The API key must come from a Google project with no billing account attached. Then going over the limit gives an error, not a bill.
- Google Search and Maps tools are never used, as they are not in the free tier.
- Free limits vary by model and account, and apply per project. The actual numbers must be read in Google AI Studio.
- Requests use the Interactions API with a JSON schema, low thinking and `store: false`.
- On 28 December 2026, Flash-Lite answered three out of three timing requests in 1 to 2 seconds. The two larger models failed all three. Accuracy across 20 messages is still to be tested.

**Failure order:** Flash-Lite, one retry, `gemini-3.8-flash`, then the basic check. The user always sees which mode produced the result.

## 4. Data model

| Type | Main fields |
|---|---|
| **Point** | id, topic, text, status, quote, quote position, reason, edited |
| **Question** | id, topic, text, priority |
| **Guess** | question id, text, rework hours |
| **Answer** | question id, reply quote, result, overruled by user |
| **Brief line** | id, topic, text, label, quote |

- **Review status:** `confirmed`, `unclear`, `missing`
- **Comparison result:** `match`, `different`, `not_answered`, `needs_review`
- **Brief label:** `confirmed`, `answered`, `to_be_confirmed`, `proposed`. Any edited line becomes `proposed`
- **Topics:** deliverable, pages, features, content, design, deadline, budget, responsibilities, definition of done, constraints

## 5. Quote checker

This is the most important code in the product. It treats all AI output as untrusted.

1. Find the quote in the client's message, ignoring only case, spacing and quotation mark style.
2. Show the wording from the original message, not the AI's copy of it.
3. **No match:** the point cannot be Confirmed or Unclear. It becomes "To be confirmed".
4. **The point adds words or numbers the quote does not support:** show the client's own words instead.
5. **The quote is part of a negative statement** ("no online payment") and the point drops the negative: change it to Unclear. Unsure words such as "maybe" do the same.
6. **The point itself relies on a vague word:** change it to Unclear.

**Known limit:** a matching quote proves the client wrote those words. It does not prove the AI understood them. That is why the quote is always visible and the freelancer can correct the label.

## 6. Finding gaps and choosing questions

- Code compares the points with a fixed list: deliverable, pages, features, content, design, deadline, budget, responsibilities and definition of done.
- Any topic with no point becomes Missing, with a ready-made question.
- Vague words are found by code, even if the AI misses them.
- Questions are ordered by how much rework a wrong guess could cause: features and deliverables first, then pages, content, deadline, budget and the rest.
- At most five questions are used, and no more than two on the same topic.

## 7. Comparing guesses

- Guesses are locked before the reply box opens. Unlocking them clears the comparison.
- The AI returns a result and a quote from the reply for each question. The same quote check applies.
- A result without a matching quote becomes `needs_review`.
- **Hours at risk** is the sum of the freelancer's own hours for guesses marked Different.
- Without AI, the freelancer matches the reply and chooses the result.

## 8. API

| Endpoint | Input | Output |
|---|---|---|
| `POST /api/review` | `message` (10 to 6,000 characters), `basic` (true or false) | points, vague words, questions, mode used |
| `POST /api/compare` | `reply` (up to 6,000 characters), up to five questions with guesses | result and quote for each question, mode used |

Errors return a short plain message and a suitable status: 400 for bad input, 429 for too many requests. An AI failure is not an error, because the basic check takes over.

## 9. Privacy and security

- **Google may use free-tier text to improve its products.** The page says so before submission and asks users to leave out private details.
- Email addresses and phone numbers are masked with the same number of characters, so quote positions still work. Names and addresses are not detected.
- The basic check runs without contacting Google.
- Round 2 has no database. Clients are kept in the browser's local storage until they are deleted, so anyone using the same browser can see them.
- Messages and replies are never written to server logs.
- The API key exists only in `.env.local` and Vercel's settings, and is never committed.
- Client text is treated as data. Instructions inside it are ignored, and the quote checker still applies.
- React escapes all displayed text. Inputs have length limits.
- Requests are limited per visitor. On Vercel this in-memory limit is approximate.

## 10. Testing

| Area | What is tested |
|---|---|
| Quote checker | Invented quotes, changed case, numbers, negatives and masked contacts |
| Gaps and questions | Empty topics, priority order and the limit of five |
| Guess Check | Locking, hour totals, overruling and unanswered questions |
| Brief | Unresolved lines, Proposed label, edits and copied text |
| Failures | AI timeout, rate limit, invalid JSON and missing key |
| Accuracy | 20 sample messages with expected results written before running the AI |
| Whole workflow | Main example in a real browser, on desktop and phone widths |

## 11. Quality targets

- A review normally finishes within 10 seconds. After 20 seconds in total, the basic check takes over.
- The workflow works at 360 px width and with a keyboard only.
- The production build has no type errors.

## 12. Round 3 additions

- Supabase stores a brief only when the freelancer creates a client link.
- Links use long random tokens and expire. Stored briefs can be deleted.
- The client's page never shows the freelancer's guesses or hours.
- An approval records the brief version, name and time. It is a record of agreement, not a legal signature.
