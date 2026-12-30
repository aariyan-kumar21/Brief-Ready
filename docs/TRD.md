# BriefReady: Technical Requirements (TRD)

Related: [Round 2 report](Round-2.md) | [Research](Research.md) | [AI use](AI-Use.md) | [PRD](PRD.md) | [Design](Design.md) | [Implementation plan](Implementation-Plan.md)

**Main rule:** the AI suggests, code checks, and people decide.

## 1. Stack

| Part | Choice | Reason |
|---|---|---|
| Website and server | Next.js 16, React 19, TypeScript | One codebase, and the API key stays on the server |
| Validation | Zod 4 | Rejects badly formed input and AI output |
| AI | Google Gemini, free tier only | Free of charge and supports structured JSON |
| Styling | Plain CSS with variables | The look can change without touching the logic |
| Tests | Vitest | Fast checks of the core rules |
| Hosting | Vercel | Simple public deployment: [live app](https://briefready-blackorder.vercel.app) |
| Database | None in Round 2, Supabase in Round 3 | Only the client link and its files need storage |

## 2. Architecture

```text
Browser (both sides, clients saved in this browser)
   |
   |-- POST /api/review   stage 1: read the request
   |-- POST /api/plan     stage 2: tidy the freelancer's notes
   |-- POST /api/reply    stage 2: match a pasted reply
   '-- POST /api/brief    stage 4: word the brief

Every endpoint works the same way:

mask contacts -> Gemini -> Zod -> our own checks -> result
                   |
                   '-- on failure: backup AI -> version without AI
```

AI reads the request, summarises the freelancer's notes, matches a pasted reply and tidies the wording of the final brief. Why and how: [AI use](AI-Use.md). The client's review, the comparison, the hours and what goes into the brief are handled in the browser by plain functions.

### Files

```text
src/app/page.tsx                  Sidebar, search, side switch, notifications and saving
src/components/Dashboard.tsx      Totals, client cards and what happens next
src/app/globals.css               All colours, sizes and layout
src/app/api/review/route.ts       Review endpoint
src/app/api/plan/route.ts         Summary endpoint for the freelancer's notes
src/app/api/reply/route.ts        Endpoint that matches a pasted reply
src/components/post.ts            Calls the endpoints and explains errors
src/components/project.ts         What is saved for each client, and its progress
src/components/Chat.tsx           Puts the stages together and sends requests
src/components/RequestStage.tsx   Stage 1: confirmed, unclear and missing
src/components/UnderstandStage.tsx  Stage 2: freelancer notes, summary and client review
src/components/PasteReply.tsx     Stage 2: copy the list and paste the client's reply
src/components/ClientOverview.tsx  What the client should do next, on top of their side
src/components/CompareStage.tsx   Stage 3: comparison
src/components/BriefStage.tsx     Stage 4: details, preview, sending and the client's answer
src/components/BriefDocument.tsx  The brief as a document, the same for both sides
src/components/Roadmap.tsx        The stages on a client card
src/components/Landing.tsx        The landing page and the change to the app
src/components/StageMap.tsx       The road with four stages on the landing page
src/components/landing.css        Styles for the landing page only
src/components/Tour.tsx           The guide through the Test Client
src/components/Drawings.tsx       Line drawings on the dashboard and landing page
src/components/sample.ts          The Test Client, built with the same checks as real requests
src/components/ui.tsx             Wavy line, comments, icons and labels
src/lib/types.ts                  Topics, shared types and Zod schemas
src/lib/quotes.ts                 Quote checker, vague words and contact masking
src/lib/review.ts                 Turns suggestions into a safe review and picks questions
src/lib/plan.ts                   Checks the summary of the freelancer's notes
src/lib/basic.ts                  Review without AI
src/lib/understanding.ts          Builds the points to review and counts the results
src/lib/reply.ts                  Checks which answer belongs to which point
src/lib/brief.ts                  Builds the lines of the brief
src/lib/document.ts               Turns the lines into the finished brief and checks the AI wording
src/app/api/brief/route.ts        Summary endpoint for the final brief
src/lib/ai.ts                     The only file that calls the AI: Gemini, then Groq as a backup
src/lib/checklists.ts             Suggestions for each kind of business, without AI
src/lib/time.ts                   Adds up the times to build
src/lib/limit.ts                  Requests allowed per visitor
tests/                            Automated tests
tests/accuracy/                   20 messages with expected answers, and the measured results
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

- The code contains a fixed list of free models. The model cannot be changed by a setting or a request.
- **Code cannot guarantee zero cost by itself.** The API key must come from a Google project with no billing account attached. Then going over the limit gives an error, not a bill.
- Google Search and Maps tools are never used, as they are not in the free tier.
- Free limits vary by model and account, and apply per project. The actual numbers must be read in Google AI Studio.
- Requests use the Interactions API with a JSON schema, low thinking and `store: false`.
- On 28 December 2026, Flash-Lite answered three out of three timing requests in 1 to 2 seconds. The two larger models failed all three. Accuracy across 20 messages: [AI use, section 5](AI-Use.md#5-measured-results).

**Failure order:** Flash-Lite, one retry, `gemini-3.8-flash`, then the basic check. If `GROQ_API_KEY` is set, Groq's `openai/gpt-oss-120b` (Free plan) takes the place of the retry. A busy model gets a one second pause before a retry, and a model at its limit is skipped. The user always sees which mode produced the result.

## 4. Data model

| Type | Main fields |
|---|---|
| **Point** | id, topic, text, status, quote, quote position, reason, edited |
| **Question** | id, topic, text, priority |
| **Plan** | the notes it came from, points, questions, mode used |
| **Item** | topic, who it came from, question, text, hours, client's verdict, comments |
| **Brief line** | id, topic, text, label, quote, question |
| **Brief** | status, version, date, overview, lines, what the client wants changed |

- **Review status:** `confirmed`, `unclear`, `missing`
- **Client's verdict:** `right`, `different`, or none yet
- **Brief label:** `confirmed`, `agreed`, `answered`, `to_be_confirmed`, `proposed`. Any edited line becomes `proposed`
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

### Summary of the freelancer's notes

- The AI returns points, each with a quote from the notes, and up to five questions.
- A point that changes a number or drops a "no" is replaced by the freelancer's own words.
- A point without a matching quote is kept and marked for a closer look.
- Gaps that neither the notes nor the AI covered fill the remaining questions. Topics nobody raised appear in the brief as "To be confirmed".
- Nothing is sent until the freelancer has checked it.
- Without AI, every sentence becomes one point. This never replaces an AI summary that already exists.
- Summaries took 3 to 10 seconds in testing on 28 December 2026, and once failed because Google's servers were busy. Time limits are 1.8 times longer than for a review.

### Pasted reply

- "Copy the list" numbers every point and question. The client answers in one message, anywhere.
- The AI says which part of the reply answers which line, and whether it accepts the point.
- An answer counts only if its words are in the reply. The client's own words are stored, never the AI's.
- "That's right" is accepted only if the words around it have no "but", no "not" the point lacks, no doubt and no new number. Otherwise the point stays open.
- Without AI, answers are matched by their number, such as "1. Yes".
- The freelancer sees the reply with the matched parts marked, can remove a match, and then uses the answers. A point without an answer stays open: it is not counted as right, and the brief says "To be confirmed".

## 7. Comparing both versions

- The client decides whether each point is right, so no AI is needed to compare them.
- "Not quite" needs a comment. Text the client typed but did not add is still sent with the review.
- Questions the client leaves empty stay "To be confirmed".
- The score counts every point and question the freelancer sent. An answered question counts as right, and an open one does not. Details quoted from the client's message count only if they change later.
- A point counts as different if the client said "Not quite", or if both sides agreed to a change after the client had answered.
- **Extra time** is the sum of the freelancer's own hours for points that count as different. They are entered in stage 3.
- After the review, either side can ask for a change, and it counts only once the other side agrees. Answering a request with another suggestion turns the request down.
- The brief opens only after the freelancer confirms the details, which is blocked while a change waits for an answer from either side. Any later change closes the brief until the details are confirmed again. Edits to other lines are kept.
- To change a sent response, the client edits a copy (`revision`). The freelancer keeps the sent version until the client sends the changes. A changed answer becomes a request to the freelancer. A first answer, a removed answer and "that's right" count at once. Brief edits to a line are cleared when its answer changes, while hours stay.

### Final brief

- The lines and their labels are decided before the AI sees them. The AI only rewrites the text and adds an overview.
- A rewritten line is used only if every number and "no" is unchanged and no contact detail is hidden. Otherwise the original wording stays.
- Each line stores who wrote it (`by`), because "you" and "we" depend on the speaker. If the AI names the client or the freelancer differently from the line, or guesses who does something, the original wording stays.
- An overview that says who does what, or has a number nobody agreed to, is left out, and the client's own request is shown instead.
- Lines the freelancer added or changed appear under "Changes to approve". The client cannot confirm until each one is accepted. Accepted lines are not asked again in the next version.
- **Download PDF** uses the browser's own print window (`print()`), so the text stays sharp and selectable and no library is needed. Print styles in `globals.css` hide everything except the brief. The person chooses "Save as PDF".
- Earlier stages are locked while the client has the brief and after it is confirmed.

## 8. API

| Endpoint | Input | Output |
|---|---|---|
| `POST /api/review` | `message` (10 to 6,000 characters), `basic` (true or false) | points, vague words, questions, mode used |
| `POST /api/brief` | `lines` (1 to 100 settled or proposed lines) | overview, text for each line, mode used |
| `POST /api/reply` | `reply` (1 to 6,000 characters), `items` (1 to 100 points and questions), `basic` | the client's words for each answered item, mode used |
| `POST /api/plan` | `notes` (10 to 6,000 characters), `message`, `open` points, `basic` | points, questions, mode used |

Errors return a short plain message and a suitable status: 400 for bad input, 429 for too many requests. An AI failure is not an error, because the basic check takes over.

## 9. Privacy and security

- **Google may use free-tier text to improve its products.** The page says so before submission and asks users to leave out private details.
- Email addresses and phone numbers are masked with the same number of characters, so quote positions still work. Names and addresses are not detected.
- The basic check runs without contacting Google.
- Round 2 has no database. Clients are kept in the browser's local storage until they are deleted, so anyone using the same browser can see them.
- Messages are never written to server logs.
- The API key exists only in `.env.local` and Vercel's settings, and is never committed.
- Client text is treated as data. Instructions inside it are ignored, and the quote checker still applies.
- React escapes all displayed text. Inputs have length limits.
- Requests are limited per visitor. On Vercel this in-memory limit is approximate.

## 10. Testing

| Area | What is tested |
|---|---|
| Quote checker | Invented quotes, changed case, numbers, negatives and masked contacts |
| Gaps and questions | Empty topics, priority order and the limit of five |
| Guess Check | Items to review, score, hour totals, overruling and unanswered questions |
| Pasted reply | Invented words, a "yes" that changes the point, numbered answers without AI, unanswered points |
| Brief | Unresolved lines, Proposed label, edits and copied text |
| Failures | AI timeout, rate limit, invalid JSON and missing key |
| Accuracy | 20 sample messages with expected results written before running the AI: `node tests/accuracy/run.mjs` |
| Whole workflow | Main example in a real browser, on desktop and phone widths |

## 11. Quality targets

- A review normally finishes within 10 seconds. After 20 seconds in total, the basic check takes over.
- The workflow works at 360 px width and with a keyboard only.
- The production build has no type errors.

## 12. Round 3 additions

- Supabase stores a brief only when the freelancer creates a client link.
- Links look like `/c/[token]`, use long random tokens and expire. Stored briefs can be deleted.
- The client's page never receives the freelancer's hours. In Round 2 they are hidden on screen but stored in the same browser.
- An approval records the brief version, name and time. It is a record of agreement, not a legal signature.
- **Share on WhatsApp** opens a `wa.me` link with the message filled in. It cannot attach files.
- **Reference links and moodboard:** two or three links or images for each brief, with limits on size and type. Links are only shown. The server never opens them.
- **Voice notes:** a new endpoint sends the audio to Groq's `whisper-large-v3-turbo`, then the text goes through the normal stage 1 check. The client checks the text first. If Groq fails, they can type instead.
- **Change Check** compares a new message with the lines of the confirmed brief: already included, new work, or conflict. The same quote checker applies, and a change counts only once both sides agree.
- **Versions:** a confirmed brief is never edited. A change creates the next version, such as v1.1. Each version can be downloaded as a PDF with the time it was confirmed.
- **Guessing habits and scope report** counts results by topic across the saved projects. This is plain code and needs no AI. "Rework hours avoided" is the sum of the hours the freelancer entered for changes.
- **Sample History** uses separate made-up data and is never added to real totals.

**Groq voice limits**, read on 31 December 2026:

| Limit | Value | Source |
|---|---|---|
| Requests | 10 a minute, 100 a day | [Rate limits](https://console.groq.com/docs/rate-limits) |
| Audio | 30 minutes an hour, 2 hours a day | Same page |
| File size on the free tier | 25 MB | [Speech to text](https://console.groq.com/docs/speech-to-text) |

- The rate limits page does not say clearly which plan its table is for, so the first two rows must be checked in our own Groq account before building.
- `ogg` files are accepted, but `opus` is not listed. WhatsApp voice notes usually use Opus, so a real one must be tested first.

## 13. Run it on your own computer

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/aariyan-kumar21/Brief-Ready.git
cd Brief-Ready
npm install
npm run dev
```

Open http://localhost:3000. **It works without an API key**, using the basic check.

<details>
<summary><b>Turn on the AI (free)</b></summary>

1. Create a key at [Google AI Studio](https://aistudio.google.com/apikey). Use a Google project with **no billing account**, so you can never be charged.
2. Copy `.env.example` to a new file named `.env.local`
3. Paste the key after `GEMINI_API_KEY=` and save
4. Restart `npm run dev`

`.env.local` is ignored by git, so the key is never uploaded.

</details>
