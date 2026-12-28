# BriefReady: Implementation Plan

Related: [PRD](PRD.md) | [TRD](TRD.md) | [Design](Design.md)

**Build started on 28 December 2026.**

## 1. Current state

| Item | State |
|---|---|
| Project folder, installed packages and empty git repository | Done on 28 December 2026 |
| App code | Phases 1 to 5 built with Client and Freelancer sides, and tried with a real Gemini review |
| Free Gemini models checked in Google's documentation | Done |
| Gemini API key | Added and working |
| Round 2 deadline | **31 December 2026, 10:00 IST** (confirmed by Aariyan on 28 December) |

## 2. Round 2 build order

Each phase ends with something that works. Later phases can be cut without breaking earlier ones.

### Phase 1: Safe core logic

- [x] Types and Zod schemas
- [x] Quote checker
- [x] Vague words, gap checklist and question priority
- [x] Basic check without AI
- [x] Tests for each of these

**Done when:** the restaurant example gives the expected labels without AI, and invented quotes fail the tests.

### Phase 2: AI review

- [x] Gemini client limited to free models
- [x] Contact masking
- [x] Review endpoint with second model and basic check
- [x] Tests using fake AI responses

**Done when:** a real message returns a checked review, and removing the API key still gives a usable result.

### Phase 3: Message and Review screens

- [x] Step flow and saved tab state
- [x] Message screen with example and privacy notice
- [x] Review screen with highlighted quotes and corrections

**Done when:** PRD requirements R1 to R7 work in the browser.

### Phase 4: Guess Check

- [x] Freelancer's notes, turned into points and questions by AI and checked before sending
- [x] Time to build, and private extra hours for changes in the comparison
- [x] Copying the questions, in stage 2
- [x] Client review with comments
- [x] Comparison, overruling and extra time for changes

**Done when:** R8 to R13 work from both sides.

### Phase 5: Brief

- [x] Brief and checklist builder
- [x] Formatted brief with an AI summary or every detail spelled out
- [x] Sending the brief, and the client confirming it or requesting changes
- [x] Editing, labels and copying

**Done when:** R14 to R18 work and the whole main example runs from start to finish.

### Phase 6: Test and go live

- [ ] 20 sample messages with expected results
- [ ] Compare the free models and choose one
- [ ] Full test on desktop and phone widths, and by keyboard
- [ ] Deploy to Vercel and repeat the main example on the live site

**Done when:** the public link works in a private browser window.

### Phase 7: UI and feedback

- [x] Two-sided design with stages and notifications
- [ ] Aariyan's review of the new design
- [ ] Try it with freelancers and fix the most important problems

### Phase 8: Submit

- [ ] README with architecture, decisions, AI use, libraries, limits and contribution
- [ ] Three improvements named
- [ ] Links checked in a private browser window
- [ ] Make the repository public just before submitting
- [ ] Submit by 07:00 on 31 December, three hours before the deadline

## 3. If time runs short

**Cut first:** highlighting on selection, extra visual polish, drag or motion effects.

**Never cut:** the quote checker, Guess Check, the editable brief, the basic check, the live link and the README.

**Stop adding features** once 75% of the remaining time has passed. Use the rest for testing and submission.

## 4. Round 3 build order

1. Supabase and private client link
2. Approved Handoff with "You will get / You won't get"
3. Third improvement, to be decided
4. Testing, accessibility and documentation
5. Gap report, only if everything above is finished

No Round 3 work starts until that window officially opens.

## 5. Who does what

| Aariyan | Claude |
|---|---|
| Share the official Round 2 instructions | Write code and tests from these documents |
| Create the Gemini key in a project **without billing** and put it in `.env.local` | Keep the key out of code, chat and git |
| Decide the final UI and review each phase | Apply the design and fix problems |
| Create the GitHub and Vercel accounts or sign in | Prepare the repository and deployment steps |
| Contact freelancers and collect feedback | Prepare the questions and summarise replies |
| Write the personal contribution in own words | Draft the README and the AI use statement |

Judges may ask Aariyan to explain any part. After each phase, Claude gives a short plain explanation of how it works.

## 6. How this matches the Round 2 scoring

| Criterion | Points | Covered by |
|---|---|---|
| Core workflow runs end to end | 30 | Phases 1 to 6 |
| Technical depth and reliability | 25 | Quote checker, basic check and tests |
| Progress against the plan | 20 | These documents, commits and the Round 1 deck |
| The three improvements you named | 15 | PRD section 7 |
| Usability so far | 10 | Phase 7 |

## 7. Rules to follow

- Only work done inside the official build window counts. Commits are made as each phase finishes, as evidence.
- AI help and libraries are disclosed in the README.
- No code or wording is copied from other teams.
- Test results are reported as measured, including poor ones.

## 8. Decisions needed

| Decision | Needed before |
|---|---|
| Any further UI changes | Phase 7 |
| The third Round 3 improvement, because the side-by-side view is already built | Phase 8 |
