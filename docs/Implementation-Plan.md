# BriefReady: Implementation Plan

Related: [PRD](PRD.md) | [TRD](TRD.md) | [Design](Design.md)

**Coding starts only when Aariyan says "start build".**

## 1. Current state

| Item | State |
|---|---|
| Project folder, installed packages and empty git repository | Done on 28 December 2026 |
| App code | Not started |
| Free Gemini models checked in Google's documentation | Done |
| Gemini API key | Needed from Aariyan |
| Round 2 deadline | **To be confirmed.** It was 30 December, 10:00, before Round 1 was delayed. |

## 2. Round 2 build order

Each phase ends with something that works. Later phases can be cut without breaking earlier ones.

### Phase 1: Safe core logic

- [ ] Types and Zod schemas
- [ ] Quote checker
- [ ] Vague words, gap checklist and question priority
- [ ] Basic check without AI
- [ ] Tests for each of these

**Done when:** the restaurant example gives the expected labels without AI, and invented quotes fail the tests.

### Phase 2: AI review

- [ ] Gemini client limited to free models
- [ ] Contact masking
- [ ] Review endpoint with second model and basic check
- [ ] Tests using fake AI responses

**Done when:** a real message returns a checked review, and removing the API key still gives a usable result.

### Phase 3: Message and Review screens

- [ ] Step flow and saved tab state
- [ ] Message screen with example and privacy notice
- [ ] Review screen with highlighted quotes and corrections

**Done when:** PRD requirements R1 to R7 work in the browser.

### Phase 4: Guess Check

- [ ] Guesses, hours and locking
- [ ] Copying the questions
- [ ] Reply comparison, overruling and hours at risk

**Done when:** R8 to R13 work, with AI and by hand.

### Phase 5: Brief

- [ ] Brief and checklist builder
- [ ] Editing, labels and copying

**Done when:** R14 to R18 work and the whole main example runs from start to finish.

### Phase 6: Test and go live

- [ ] 20 sample messages with expected results
- [ ] Compare the free models and choose one
- [ ] Full test on desktop and phone widths, and by keyboard
- [ ] Deploy to Vercel and repeat the main example on the live site

**Done when:** the public link works in a private browser window.

### Phase 7: UI and feedback

- [ ] Apply Aariyan's design
- [ ] Try it with freelancers and fix the most important problems

### Phase 8: Submit

- [ ] README with architecture, decisions, AI use, libraries, limits and contribution
- [ ] Repository opened to the judges
- [ ] Three improvements named
- [ ] Links checked in a private browser window
- [ ] Submit at least three hours before the deadline

## 3. If time runs short

**Cut first:** highlighting on selection, extra visual polish, drag or motion effects.

**Never cut:** the quote checker, Guess Check, the editable brief, the basic check, the live link and the README.

**Stop adding features** once 75% of the remaining time has passed. Use the rest for testing and submission.

## 4. Round 3 build order

1. Supabase and private client link
2. Two Versions view
3. Approved Handoff with "You will get / You won't get"
4. Testing, accessibility and documentation
5. Gap report, only if everything above is finished

No Round 3 work starts until that window officially opens.

## 5. Who does what

| Aariyan | Claude |
|---|---|
| Confirm the deadline and official instructions | Write code and tests from these documents |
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
| Approve or change these four documents | Starting the build |
| Round 2 deadline | Starting the build |
| Gemini key added to `.env.local` | Testing Phase 2 with real AI |
| Final UI reference | Phase 7 |
