# BriefReady: Product Requirements (PRD)

**Team:** Black Order (Aariyan Kumar, solo) | **Event:** HackTheFuture, BuildX | **Status:** Draft for approval

Related: [TRD](TRD.md) | [Design](Design.md) | [Implementation plan](Implementation-Plan.md)

## 1. Summary

BriefReady turns one pasted client message into an editable project brief. It shows what the client confirmed, what is unclear and what is missing, with the client's own words as proof.

Its main feature, **Guess Check**, asks the freelancer to write down what they would have assumed. It then compares those guesses with the client's real answers, before any work starts.

## 2. Problem

Clients often send short requests such as "Build a website where customers can order food." Important details are left out, so the freelancer guesses. A wrong guess means the client gets something they did not want and the freelancer redoes the work.

Evidence used in Round 1:

- 48% of 228 companies reported incomplete or hidden requirements, and 41% reported communication flaws with the customer (NaPiRE survey, 2014/15, arXiv 1611.10288).
- 80% of marketers think they write good briefs. Only 10% of agencies agree (BetterBriefs Project, 2021).

## 3. Users

| User | Need |
|---|---|
| **Freelancer or small team** (main user) | Know what is settled, what to ask, and what a wrong guess would cost |
| **Client** | Answer a few simple questions and see exactly what they will get |

**Setting:** requests that arrive by chat or email, before a price or start date is agreed.

## 4. Goals and targets

| Goal | Target |
|---|---|
| Never present an assumption as a fact | 0 points marked Confirmed without a matching quote |
| Find what the client left out | 90% of missing details found across 20 test messages |
| Be useful to real people | Feedback from at least 5 freelancers |
| Keep working if the AI fails | The full workflow can be finished without AI |

These are targets, not results. Real figures will be reported after testing.

## 5. The workflow

1. **Paste:** the freelancer pastes the client's message.
2. **Find gaps:** BriefReady labels each detail Confirmed, Unclear or Missing.
3. **Assume:** the freelancer writes a guess and the rework hours for each open question, then locks them.
4. **Answer:** the client answers up to five short questions.
5. **Compare:** BriefReady shows which guesses were wrong and the hours at risk.
6. **Approve:** the client approves the brief (Round 3).

In Round 2 the freelancer copies the questions to the client and pastes the reply back in. In Round 3 the client answers through a private link.

## 6. Round 2 requirements

"Source" shows whether the item comes from the problem statement or is our own addition.

### Proof-Backed Review

| ID | Requirement | Source |
|---|---|---|
| R1 | Accept one pasted message and show its original wording beside the review | Problem statement |
| R2 | Extract stated deliverables, features, constraints, dates and responsibilities | Problem statement |
| R3 | Label every point Confirmed, Unclear or Missing | Problem statement |
| R4 | Show the exact client quote for every Confirmed and Unclear point | Problem statement |
| R5 | Flag vague words such as "modern", "simple" and "ASAP" | Problem statement |
| R6 | List important decisions the message does not settle | Problem statement |
| R7 | Let the freelancer correct a label or remove a point | Ours |

### Questions and Guess Check

| ID | Requirement | Source |
|---|---|---|
| R8 | Suggest up to five prioritised questions that can be copied | Problem statement |
| R9 | Record a guess and estimated rework hours for each question | Ours |
| R10 | Lock guesses before the client's reply can be entered | Ours |
| R11 | Compare guesses with the reply as Match, Different or Not answered, quoting the reply | Ours |
| R12 | Let the freelancer overrule any comparison | Ours |
| R13 | Show the number of wrong guesses and the total hours at risk | Ours |

### Editable brief

| ID | Requirement | Source |
|---|---|---|
| R14 | Build a brief and deliverables checklist from confirmed details only | Problem statement |
| R15 | Mark everything unresolved as "To be confirmed" | Problem statement |
| R16 | Allow every line to be edited, and stop calling it Confirmed once it is changed | Problem statement, second part is ours |
| R17 | Label anything the freelancer adds or changes as "Proposed", never Confirmed | Ours |
| R18 | Copy the brief and the questions | Problem statement |

### Dashboard

| ID | Requirement | Source |
|---|---|---|
| R22 | Add, rename, open and delete clients from a sidebar | Ours |
| R23 | Give each client a chat that holds the request, review, guesses, replies and comparison | Ours |
| R24 | Show every client's next step, settled details and rework at risk in an overview | Ours |
| R25 | Accept more messages from the same client without losing guesses | Ours |

### Reliability and trust

| ID | Requirement | Source |
|---|---|---|
| R19 | Offer a basic check that sends nothing to an AI, and use it automatically if the AI fails | Ours |
| R20 | Tell users before they submit that the text goes to Google's free AI service | Ours |
| R21 | Hide email addresses and phone numbers before sending text to the AI | Ours |

## 7. Round 3: the three improvements

The three improvements we will name in the Round 2 submission:

1. **Private client link:** the client answers the questions on their own page, without an account.
2. **Two Versions:** a side-by-side view of what the freelancer assumed and what the client wanted.
3. **Approved Handoff:** a "You will get / You won't get" brief that the client approves.

A gap report may be added only if these three are finished.

## 8. Not building

Live chat, user accounts, payments, integrations, price estimates, file uploads and mobile apps.

**Possible later:** Hinglish and other Indian languages, contradiction checks and more project types.

## 9. Main example

> Build a website where customers can order food.

| Step | Expected result |
|---|---|
| Review | "Build a website" is Confirmed. "can order food" is Unclear. Launch date, budget and content are Missing. |
| Question | How should customers order and pay? |
| Guess | Orders by WhatsApp, 20 hours to redo |
| Client reply | "They should add items to a cart and pay online." |
| Comparison | Different, 20 hours at risk |
| Brief | Cart and online payment, marked as answered by the client |

The 20 hours is an example entered by the freelancer, not a measured figure.

## 10. Round 2 is done when

- A new visitor can go from a pasted message to a copied brief without help.
- The main example gives the result above, with AI and with the basic check. In the basic check, the freelancer chooses Match or Different.
- An invented quote can never be shown as Confirmed. Automated tests prove this.
- The site is live at a public link and the source code can be opened by the judges.
- The README covers the architecture, AI use, libraries, limits and contributions.

## 11. Risks

| Risk | Response |
|---|---|
| The AI invents a detail | Code checks every quote and the freelancer reviews the result |
| The free AI limit is reached | Try a second free model, then the basic check |
| Clients' private text is sent to the AI | Notice, contact masking and a no-AI option |
| One person, short deadline | Core workflow first, visual design second, extras last |
| No freelancer feedback in time | Say so honestly in the submission |
