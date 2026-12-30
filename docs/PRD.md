# BriefReady: Product Requirements (PRD)

**Team:** Black Order (Aariyan Kumar, solo) | **Event:** HackTheFuture, BuildX | **Status:** Updated on 30 December 2026 to match the app

**Live app:** [briefready-blackorder.vercel.app](https://briefready-blackorder.vercel.app)

Related: [Round 2 report](Round-2.md) | [Research](Research.md) | [AI use](AI-Use.md) | [TRD](TRD.md) | [Design](Design.md) | [Implementation plan](Implementation-Plan.md)

## 1. Summary

BriefReady turns one pasted client message into an editable project brief. It shows what the client confirmed, what is unclear and what is missing, with the client's own words as proof.

Its main feature, **Guess Check**, asks the freelancer to write down what they think the client wants. The client confirms or corrects each point, and the freelancer sees what they got right, before any work starts.

## 2. Problem

Clients often send short requests such as "Build a website where customers can order food." Important details are left out, so the freelancer guesses. A wrong guess means the client gets something they did not want and the freelancer redoes the work.

Evidence (all sources and limits are in [Research](Research.md)):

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

Measured so far: see [AI use, section 5](AI-Use.md#5-measured-results). No freelancer has tested the app yet.

## 5. The workflow

The Client and Freelancer buttons switch sides. Each time one side sends something, the other gets a notification.

| Stage | Side | What happens |
|---|---|---|
| 1. Request | Client | Describes what they want |
| | Freelancer | Sees what is Confirmed, Unclear and Missing |
| 2. Understanding | Freelancer | Writes everything they understood, checks the points and questions made from it, then sends them |
| | Client | Confirms each point, or comments with what they want instead. If they answer in WhatsApp or email, the freelancer pastes the reply. |
| 3. Comparison | Freelancer only | Sees what was right, what was different and the extra time for changes, then accepts changes or suggests others |
| 4. Final brief | Freelancer | Edits the details, creates the brief, checks the preview and sends it |
| | Client | Accepts or refuses each proposed change, then confirms the brief or asks for changes |

In Round 2 both sides run in the same browser. There are no accounts yet.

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
| R9 | Turn the freelancer's own text into points and questions with AI, and let them check and edit everything before it is sent | Ours |
| R10 | Show what is missing and unclear while the freelancer writes, and let them give a time to build | Ours |
| R11 | Let the client confirm each point or explain what they want. Sent responses are locked, and can be reopened, changed and sent again. Each side accepts or answers the changes the other side asks for | Ours |
| R30 | Copy the points and questions as a numbered list, paste the client's reply, and match it to them using only the client's own words. The freelancer checks the matches before they count, and anything unanswered stays open | Ours, promised in Round 1 |
| R12 | Compare both versions for the freelancer only, and let them overrule a result | Ours |
| R13 | Show how many points and questions were right, how many changed and the extra time for the changes | Ours |

### Editable brief

| ID | Requirement | Source |
|---|---|---|
| R14 | Build a brief and deliverables checklist from confirmed details only | Problem statement |
| R15 | Mark everything unresolved as "To be confirmed" | Problem statement |
| R16 | Allow every line to be edited, and stop calling it Confirmed once it is changed | Problem statement, second part is ours |
| R17 | Label anything the freelancer adds or changes as "Proposed", never Confirmed | Ours |
| R28 | Show the brief as a formatted document, either summarised by AI or with every detail spelled out | Ours |
| R29 | Let the client confirm the brief or request changes, and tell the freelancer when work can start | Ours |
| R18 | Copy the brief and the questions | Problem statement |
| R37 | Let both sides download the brief as a PDF that says its version and whether the client confirmed it | Ours |

### Dashboard and two sides

| ID | Requirement | Source |
|---|---|---|
| R22 | Add, rename, open and delete clients from a sidebar | Ours |
| R23 | Give each client a chat that holds every stage | Ours |
| R24 | Show every client's progress on a dashboard | Ours |
| R25 | Switch between the Client and Freelancer sides | Ours |
| R26 | Notify the other side when something is sent | Ours |
| R27 | Never show the extra hours for changes or the comparison to the client | Ours |
| R38 | Show the client what to do next, how many points are answered and the time to build | Ours |
| R31 | Search clients by name, request or feature | Ours |

### Suggestions by kind of business

| ID | Requirement | Source |
|---|---|---|
| R32 | Suggest questions the client did not mention, for a restaurant, online shop, portfolio, clinic, salon or any other business, without AI | Ours, from [25 websites](Website-Research.md) |
| R33 | Let the freelancer pick which suggestions to ask, and keep them out of the brief until the client answers | Ours |
| R34 | Show a Test Client on the first visit, filled in up to stage 3, that people can finish or delete | Ours |
| R35 | Open with a landing page that explains the four stages and leads into the app | Ours |
| R36 | Guide a new visitor through the Test Client, one card for each stage | Ours |

### Reliability and trust

| ID | Requirement | Source |
|---|---|---|
| R19 | Offer a basic check that sends nothing to an AI, and use it automatically if the AI fails | Ours |
| R20 | Tell users before they submit that the text goes to Google's free AI service | Ours |
| R21 | Hide email addresses and phone numbers before sending text to the AI | Ours |

## 7. Round 3: the three improvements

None of these is built yet.

| ID | Requirement |
|---|---|
| | **1. Separate client and freelancer workspaces** |
| N1 | Create a private link (`/c/[token]`). The client answers the Guess Check and confirms the brief on their own device, without a login |
| N2 | Never send the freelancer's hours to the client's device |
| N3 | Let the client attach two or three website links or screenshots in stages 1 and 2 (reference links and moodboard) |
| N4 | Let the client upload a voice note in stage 1, turn it into text, and let them check the text before it is sorted. The freelancer can also play it |
| N10 | Open WhatsApp with the client's link in a message, in one click |
| | **2. Change Check** |
| N5 | Compare a message that arrives after the brief is agreed with that brief: already included, new work, or conflicts with something agreed |
| N6 | Let the freelancer add hours, and let the client sign off the new version, such as v1.1 |
| N7 | Keep every version, and download any of them as a PDF with the date and time the client confirmed it |
| | **3. Guessing habits and scope report** |
| N8 | Across all projects, show how often the first guess was right, what is often guessed wrong and the total rework hours avoided, without AI |
| N9 | Offer a Sample History that is always labelled as sample data and kept apart from real projects |

Why each one matters and when it is done: [Round 2 report, section 1](Round-2.md#1-three-improvements-for-round-3). The comparison, the "You will get / You won't get" brief and client approval were planned for Round 3 but are already built.

## 8. Not building

Instant messaging, user accounts, payments, integrations, price estimates and mobile apps. File uploads are not in Round 2. Round 3 adds only screenshots and voice notes.

**Possible later:** full support for Hinglish and other Indian languages, and more project types.

## 9. Main example

> Build a website where customers can order food.

| Step | Expected result |
|---|---|
| Review | "Build a website" is Confirmed. "can order food" is Unclear. Launch date, budget and content are Missing. |
| Question | How should customers order and pay? |
| Guess | Orders by WhatsApp |
| Client review | "Not quite", with the comment "They should add items to a cart and pay online." |
| Comparison | Different, +20 hours for the change |
| Brief | Cart and online payment, marked as the client's words |

The 20 hours is an example entered by the freelancer, not a measured figure.

## 10. Round 2 is done when

- A new visitor can go from a pasted message to a copied brief without help.
- The main example gives the result above, with AI and with the basic check.
- An invented quote can never be shown as Confirmed. Automated tests prove this.
- The site is live at a public link and the source code can be opened by the judges.
- The README and the linked documents cover the architecture, research, AI use, libraries, limits and contributions.

## 11. Risks

| Risk | Response |
|---|---|
| The AI invents a detail | Code checks every quote and the freelancer reviews the result |
| The free AI limit is reached | Try a second free model, then the basic check |
| Clients' private text is sent to the AI | Notice, contact masking and a no-AI option |
| One person, short deadline | Core workflow first, visual design second, extras last |
| No freelancer feedback in time | Say so honestly in the submission |
