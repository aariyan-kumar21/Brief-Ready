# BriefReady: Round 2 report

**Team:** Black Order (Aariyan Kumar, solo) | **Event:** HackTheFuture, BuildX | **Date:** 30 December 2026

**Live app:** [briefready-blackorder.vercel.app](https://briefready-blackorder.vercel.app) (no login needed)

Related: [Research](Research.md) | [AI use](AI-Use.md) | [PRD](PRD.md) | [TRD](TRD.md) | [Design](Design.md) | [Plan](Implementation-Plan.md)

## 1. Three improvements for Round 3

None of these is in the app today. Each one adds something new the product can do.

### Improvement 1: Separate client and freelancer workspaces

- **Problem today:** both sides use the same browser, or the client's reply is pasted in.
- **What we will add:** each side works on their own device, at their own time. The freelancer creates a private link (`/c/[token]`). The client opens it on their own phone, without a login, answers the Guess Check and confirms the brief. The freelancer's hours stay completely hidden.
- **Share on WhatsApp:** one click opens WhatsApp with the link written in a message, and the freelancer picks the chat.
- **Reference links and moodboard:** in stages 1 and 2, the client can attach two or three website links or screenshots, so a word like "modern" has a picture behind it.
- **Voice notes:** in stage 1, the client can upload a WhatsApp voice note. It is turned into text with Groq's `whisper-large-v3-turbo`, then sorted into Confirmed, Unclear and Missing like any other message. The freelancer can also play it.
- **Done when:** a client on a second device can answer every point and confirm the brief, and the freelancer's hours are never sent to that device. A real WhatsApp voice note gives a text the client can check before it is used.

### Improvement 2: Change Check

- **Problem today:** after the brief is agreed, clients still write "can you also add...". BriefReady stops at the agreed brief.
- **What we will add:** the freelancer pastes the new message. BriefReady compares it with the agreed brief and shows what is **already included**, what is **new work** and what **conflicts with something agreed**. The freelancer adds the extra hours, which the client does not see. The client then signs off brief v1.1.
- **PDF of each version:** today only the current brief can be downloaded. Every version will be kept, so v1 or v1.1 can be downloaded with the stamp "Confirmed by client on [date and time]". It is a record, not a legal signature.
- **Done when:** a new message leads to a confirmed v1.1 with the extra hours recorded, and v1 can still be downloaded unchanged.

### Improvement 3: Guessing habits and scope report

- **Problem today:** each Guess Check score belongs to one project, so freelancers can repeat the same mistake.
- **What we will add:** a view across all projects that shows how often the first guess was right, what is often guessed wrong (such as payments or hosting) and the total rework hours avoided. It is plain code and uses no AI.
- **Sample History:** a switch that fills the view with made-up projects, so a new visitor sees it working. It is always labelled as sample data and never mixed with real numbers.
- **Done when:** the numbers match the freelancer's saved projects. "Rework hours avoided" adds up the hours the freelancer entered for each change, so it is shown as an estimate.

## 2. Round 1 promises, checked one by one

### Promised for Round 2

| Promise | Status | Where to find it |
|---|---|---|
| Paste a message | Done | Stage 1, on either side |
| Labels with checked quotes | Done | Stage 1: Confirmed, Unclear and Missing, marked in the client's message |
| Vague-word flags | Done | Stage 1: words such as "modern" and "ASAP" are Unclear |
| Missing-details checklist | Done | Stage 1, plus suggestions for five kinds of business |
| Up to 5 ranked questions | Done | Stage 2, ordered by how much rework a wrong guess could cause. Questions picked from the suggestions are added to these. |
| Guess Check | Done | Stages 2 and 3 |
| Client's reply can be pasted in | Done | Stage 2, after sending: "Copy the list", then paste the reply |
| Editable brief and checklist, with copy | Done | Stage 4. Both sides can also download it as a PDF. |
| Backup mode if the AI fails | Done | Every AI step has one |
| 20 test requests with real figures | Done | [AI use, section 5](AI-Use.md#5-measured-results) |
| Choose the AI by testing | Partly | Speed and cost were compared. Accuracy was measured only for the chosen model. |
| Live website | Done | [briefready-blackorder.vercel.app](https://briefready-blackorder.vercel.app) |

### Planned for Round 3

| Feature | Status |
|---|---|
| Two versions side by side | **Built early**, stage 3 |
| "You will get / You won't get" | **Built early**, as "Deliverables checklist" and "Not included" in the brief |
| Client approval | **Built early**. The client confirms the brief or asks for changes. |
| Gap report | **Partly**. Stage 3 shows what was right, what was different and the extra hours. There is no separate report yet. The scope report is Round 3, improvement 3. |
| Private client link | Round 3, improvement 1, now called "Separate client and freelancer workspaces" |
| Guided chat | Replaced by the private link, where the client answers the Guess Check step by step |

## 3. Completed features

1. **Request check:** every point shows the client's own words as proof.
2. **Suggestions by kind of business:** restaurant, online shop, portfolio, clinic, salon, or any other business.
3. **Freelancer's notes turned into clear points and questions** to check before sending.
4. **Client review:** "Yes, that's right" or "Not quite", with room to explain.
5. **Pasted replies:** for clients who answer in WhatsApp or email.
6. **Guess Check:** score, side-by-side comparison and extra hours.
7. **Agreed changes:** a later change counts only when the other side says yes.
8. **Final brief:** a formatted document the client confirms or sends back. Both sides can download it as a PDF, which says whether the client has confirmed it.
9. **Dashboard:** every client's stage, search and notifications. The client has their own overview, which says what to do next.
10. **Works without AI** from start to finish.
11. **Test Client:** a sample project filled in up to stage 3, so a new visitor sees every stage at once.
12. **Landing page and guide:** explains the four stages, then leads into the app. **Guide me** walks through the Test Client.

## 4. What changed from the original plan, and why

| Round 1 plan | What we built | Why |
|---|---|---|
| The freelancer uses the app, and the client's reply is pasted in | A **Client side and a Freelancer side** you can switch between, and pasting still works | Judges and users can see both views, and the client link can use the same screens |
| The freelancer notes one assumption per question | The freelancer **writes everything in their own words**, and AI turns it into points | It is closer to how people think, and it catches guesses nobody asked about |
| Side-by-side comparison in Round 3 | Built in Round 2 | Guess Check is hard to understand without it |
| Client approval in Round 3 | Built in Round 2 | A brief is only useful if both sides agree to it |
| Freelancer estimates hours for each guess first | Hours are added **only to changes** | Estimating every point was extra work with little use |
| A fixed checklist of missing details | The checklist **plus suggestions from 25 real websites** | A client who writes one sentence needs more specific questions |
| One AI provider with a backup mode | Google, an optional second company, then the backup mode | Google's free models were often busy during testing |
| One screen for each step | A **dashboard** with one conversation per client | Freelancers have several clients at once |
| Nothing planned for who does what | A check that the AI never **swaps the client and the freelancer** | We found this mistake while testing |
| Simple design | Redesigned several times | Earlier versions were hard to read |

**Moved to Round 3:** the private client link stays as planned, as part of "Separate client and freelancer workspaces". The other two improvements replace features that were finished early.

## 5. Technology

| Part | Choice |
|---|---|
| Website and server | Next.js 16, React 19, TypeScript |
| Checking data | Zod 4 |
| AI | Google Gemini free tier, optional Groq backup. See [AI use](AI-Use.md) |
| Tests | Vitest, 49 automated tests |
| Storage | The browser. No database in Round 2 |
| Hosting | Vercel: [live app](https://briefready-blackorder.vercel.app) |

Details: [TRD](TRD.md).

## 6. Known limits

- Both sides share one browser until the private link is built.
- Extra hours are the freelancer's own estimates.
- We have not measured how much time BriefReady saves.
- The Groq backup worked in all four AI steps with a real key, but only one example of each was tried.
