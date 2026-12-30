<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/img/logo-dark.png">
  <img src="docs/img/logo.png" alt="BriefReady logo" width="130">
</picture>

# BriefReady

**Find the wrong guess before it becomes the wrong project.**

BriefReady turns a client's message into a project brief that both sides have checked. The freelancer writes down what they understood, the client corrects it, and only then does the work start.

### [Open the live app](https://briefready-blackorder.vercel.app)

No login needed: briefready-blackorder.vercel.app

<p>
<picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/logos/nextjs-dark.svg"><img src="docs/img/logos/nextjs.svg" alt="Next.js" title="Next.js" height="44"></picture>&nbsp;&nbsp;&nbsp;
<img src="docs/img/logos/react.svg" alt="React" title="React" height="44">&nbsp;&nbsp;&nbsp;
<img src="docs/img/logos/typescript.svg" alt="TypeScript" title="TypeScript" height="44">&nbsp;&nbsp;&nbsp;
<img src="docs/img/logos/nodejs.svg" alt="Node.js" title="Node.js" height="44">&nbsp;&nbsp;&nbsp;
<img src="docs/img/logos/zod.svg" alt="Zod" title="Zod" height="44">&nbsp;&nbsp;&nbsp;
<img src="docs/img/logos/vitest.svg" alt="Vitest" title="Vitest" height="44">&nbsp;&nbsp;&nbsp;
<img src="docs/img/logos/gemini.svg" alt="Google Gemini" title="Google Gemini" height="44">
</p>

<p>
<a href="#the-problem"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/nav/problem-dark.svg"><img src="docs/img/nav/problem.svg" alt="The problem" height="24" align="middle"></picture></a> ·
<a href="#how-it-works"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/nav/how-dark.svg"><img src="docs/img/nav/how.svg" alt="How it works" height="24" align="middle"></picture></a> ·
<a href="#how-it-is-different"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/nav/different-dark.svg"><img src="docs/img/nav/different.svg" alt="How it is different" height="24" align="middle"></picture></a> ·
<a href="#try-it-in-3-minutes"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/nav/try-dark.svg"><img src="docs/img/nav/try.svg" alt="Try it" height="24" align="middle"></picture></a> ·
<a href="#honest-limits"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/nav/limits-dark.svg"><img src="docs/img/nav/limits.svg" alt="Limits" height="24" align="middle"></picture></a> ·
<a href="docs/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/nav/docs-dark.svg"><img src="docs/img/nav/docs.svg" alt="Docs" height="24" align="middle"></picture></a>
</p>

*HackTheFuture, BuildX · Team Black Order · Aariyan Kumar*

<img src="docs/img/2-guess-check.jpg" alt="Guess Check: the freelancer got 8 of 9 points right, and one wrong guess about food ordering would add 5 hours" width="880">

</div>

## The problem

A client writes: *"I want a modern website for my restaurant. Customers should be able to order food."*

The freelancer thinks of a WhatsApp button. The client means a cart with online payment. Nobody notices until the website is built.

This is a common and costly problem:

| What the research found | Who was asked |
|---|---|
| **48%** named incomplete or hidden requirements as a main problem, and **41%** named poor communication with the customer [[1]](#sources) | 228 companies in 10 countries |
| **80%** of marketers think they write good briefs. Only **10%** of creative agencies agree [[2]](#sources) | 1,700+ people in 70+ countries |
| **47%** of unsuccessful projects miss their goals because of poor requirements management [[3]](#sources) | 2,000+ project professionals |
| **57%** of agencies lose $1,000 to $5,000 a month to unbilled extra work, and another **30%** lose more [[4]](#sources) | 273 agency leaders |

The second row matters most. **Clients believe they were clear, so nobody thinks to check.**

## How it works

| Stage | Who | What happens |
|---|---|---|
| **1. Request** | Client | Describes the project in their own words. The freelancer sees what is **Confirmed**, **Unclear** and **Missing**, highlighted in the original message. |
| **2. Understanding** | Both | The freelancer writes what they understood. The client answers "Yes, that's right" or says what they want instead, in the app or in a message the freelancer pastes in. |
| **3. Guess Check** | Freelancer | Sees what they got right, what was different, and the extra hours each change needs. |
| **4. Final brief** | Both | The freelancer sends a formatted brief. The client confirms it or requests changes, and both can download it as a PDF. After that, the freelancer sees "You can start the project". |

<table>
<tr>
<td width="50%"><img src="docs/img/1-request.jpg" alt="Stage 1: the client's message with confirmed and unclear words highlighted, lists of confirmed, unclear and missing details, and suggested questions for a restaurant"><br><b>Stage 1.</b> Every label points to the client's own words.</td>
<td width="50%"><img src="docs/img/3-brief.jpg" alt="Stage 4: the project brief with a summary, key facts and a deliverables checklist"><br><b>Stage 4.</b> A brief people can read, not code.</td>
</tr>
</table>

### AI suggests, code checks, people decide

```mermaid
flowchart TD
    A["Client's message"] --> B["Gemini suggests points"]
    B --> C{"Is the quote really<br/>in the message?"}
    C -->|Yes| D["Shown with its proof"]
    C -->|No| E["Thrown away"]
    D --> F["Freelancer writes<br/>what they understood"]
    F --> G{"Client:<br/>is this right?"}
    G -->|"Yes"| H["Agreed"]
    G -->|"No, I want..."| I["Corrected before<br/>any work starts"]
    H --> J["Brief both sides confirm"]
    I --> J
```

- **No proof, no point.** Code throws away any AI point whose quote is not in the client's message.
- **Numbers and "no" are protected.** If the AI changes a number or drops a "no" while tidying the brief, the original wording stays.
- **Nobody gets swapped.** If the client writes "You buy the domain, we pay", the brief can never say it the other way round.
- **Gaps stay visible.** Unanswered details say "To be confirmed". They are never filled with a guess.
- **It works without AI.** If Gemini is busy, the app retries or switches to Groq (optional backup), tries a second free model, then uses a basic check.

## How it is different

Many good tools help with briefs, proposals or client work. This is what their own public pages describe, checked on 29 December 2026:

| Tool | What it does well | What happens to a wrong guess | Price for one person |
|---|---|---|---|
| **HoneyBook** [[5]](#sources) | Lead forms, proposals, contracts, payments, AI email drafts and meeting notes | The client approves a proposal. Its assumptions are not listed one by one. | From $29 a month, billed yearly |
| **Bonsai** [[6]](#sources) | Questionnaires, proposals, contracts, invoices | The client fills in a form. The freelancer's understanding is not checked. | Proposals and forms from $19 a month, billed yearly |
| **Upwork's job post generator** [[7]](#sources) | Turns one or two sentences into a full job post | The client edits an AI draft before a freelancer is involved. | Part of Upwork |
| **ClickUp's Creative Brief Builder** [[8]](#sources) | Writes a brief and notes what is missing | It still writes the brief from the best details available. | Part of ClickUp |
| **ChatPRD** [[9]](#sources) | Product documents for product managers | The document reflects what one person typed. | Free for 3 chats, then $15 a month |
| **BriefReady** | Checks the freelancer's understanding with the client, point by point | **The client corrects it before work starts, and the freelancer sees the extra hours.** | Free to run on Gemini's free tier |

### What makes BriefReady better at this one job

**1. It checks the freelancer, not only the client.** Other tools ask the client for more information. BriefReady also asks: *did you understand it correctly?* We found no step like Guess Check on the pages above.

**2. It shows proof.** Each confirmed point links to the client's exact words, so nobody has to trust the AI.

**3. It puts a size on a wrong guess.** "Different, +5 hours" is easier to discuss than "that is not what I meant". The freelancer enters the hours.

**4. Both sides agree to the same page.** Each proposed change needs its own yes. One "no" blocks the brief until it is settled.

<div align="center">
<img src="docs/img/4-client-confirms.jpg" alt="The client's side: a proposed change with the buttons Yes, this is okay and No, request change, and a bar to confirm the brief" width="760">
</div>

### Why not just ask a chatbot?

A chatbot can write a brief in seconds, and that is the risk: it may fill the gaps by itself. In a 2025 study of AI coding agents, models **struggled to tell clear instructions from incomplete ones**. When they asked for the missing details, results improved by **up to 74%** [[10]](#sources). The study is about coding, but the lesson fits here: ask first, then build.

### What the others do better

BriefReady does not send contracts, take payments, track time or manage leads. HoneyBook and Bonsai do. BriefReady covers the step before them: making sure the thing being sold is the thing the client wants.

## Research behind it

| What we looked at | What it changed |
|---|---|
| **4 studies** on unclear requirements | Clients think they were clear, so BriefReady checks what the *freelancer* understood |
| **5 existing tools** | None of the pages we read had a step like Guess Check, so we built that one and left out contracts and payments |
| **1 study** on AI and unclear instructions | Every AI point needs a quote, and gaps are never filled |
| **25 real websites** of restaurants, shops, portfolios, clinics and salons | Suggested questions for each kind of business. "Booking" can be a time slot, a form or a WhatsApp message. |

**Read more:** [all research, sources and limits](docs/Research.md) · [the 25 websites, feature by feature](docs/Website-Research.md)

## How AI is used

| Step | What the AI does | What it cannot do |
|---|---|---|
| **Read the request** | Lists what the client said, with a quote for each point | Add anything the client did not write |
| **Tidy the notes** | Turns the freelancer's notes into points and questions | Change a number or drop a "no" |
| **Read a pasted reply** | Finds which words answer which point | Answer for the client, or count "yes, but..." as a yes |
| **Word the brief** | Writes agreed details as clear sentences | Decide what was agreed, or swap who does what |

Missing details, suggestions, the score and the comparison use **no AI**. Every AI step has a version that works without it.

**Read more:** [models, checks, measured results and privacy](docs/AI-Use.md)

## Round 2: what is done and what changed

- **Everything promised for the Round 2 app is built**, and three features planned for Round 3 are finished early: the side-by-side comparison, "You will get / You won't get" and client approval.
- **Biggest changes to the plan:** two sides to switch between, the freelancer writes freely instead of guessing one question at a time, and hours are added only to changes.
- **Live:** [briefready-blackorder.vercel.app](https://briefready-blackorder.vercel.app)
- **Still to do:** feedback from real freelancers.

**Read more:** [each promise, each feature, each change and why](docs/Round-2.md)

## Round 3: three improvements

These are planned and not in the app yet.

| | What it adds | Why it matters |
|---|---|---|
| **1. Separate client and freelancer workspaces** | Each side works on their own device, at their own time. The client opens a private link on their own phone, without a login, answers the Guess Check and confirms the brief. The freelancer's hours stay hidden.<br>**Also:** send the link on WhatsApp in one click, reference links and images, and voice notes the freelancer can play or read. | Today both sides share one browser |
| **2. Change Check** | Paste a message that arrives after the brief is agreed. See what is already included, what is new and what conflicts with something agreed. The client signs off brief v1.1.<br>**Also:** every version kept as its own PDF, stamped with the date and time the client confirmed it. | "Can you also add..." is where extra unpaid work begins |
| **3. Guessing habits and scope report** | Across all projects: how often the first guess was right, what is often guessed wrong, and the rework hours avoided.<br>**Also:** a clearly labelled Sample History, so a new visitor can see it working. | Today each score belongs to one project, so mistakes repeat |

## Who it helps

- **Freelancers** know what is settled, what to ask and which changes need more time.
- **Clients** answer simple questions and see what they will get, and what they will not.
- **Small teams** get one agreed page instead of a long chat history.

India alone had about **7.7 million** gig workers in 2020–21, expected to reach **23.5 million** by 2029–30 [[11]](#sources). That count covers all gig work, not only freelancers who write briefs.

> We have not measured how many hours BriefReady saves. The numbers above show the size of the problem, not our results.

## Try it in 3 minutes

### [Open the live app](https://briefready-blackorder.vercel.app)

Nothing to install and no login. You play both sides, using the **Client** and **Freelancer** buttons at the top right.

<img src="docs/img/0-landing.jpg" alt="The landing page: turn messy requests into clear briefs, with Start free and Guide me" width="880">

### The quick way: open the Test Client

The dashboard already has a **Test Client**, a made-up restaurant owner. Stages 1 to 3 are already filled in, and you finish the last one.

1. **Press Guide me** on the landing page. A small guide card walks you through the stages. To look around alone, press **Start free** and then **Open** on the Test Client card.
2. **Request:** the client's message, with 6 details Confirmed, 4 Unclear and 3 Missing.
3. **Understanding:** the 6 points and 4 questions the freelancer sent.
4. **Comparison:** 7 of 10 right. The freelancer guessed WhatsApp orders and dark colours. The client wants a cart with online payment and light colours, which adds 15 hours. One question is still open.
5. **Finish it yourself:** press **Confirm the details**, **Create the final brief**, **Create brief** and **Confirm and send to client**.
6. **Confirm as the client:** switch to **Client** and press **Confirm the brief**. The open question stays "To be confirmed" instead of being guessed.

The Test Client's text is sample data, not a real person or real feedback. Delete it with the bin icon at the top right of its chat, and it will not come back.

### The full way: start with your own request

1. **Add a client.** Press **Create your first brief** at the end of the landing page, or **Add client** on the dashboard. You can change the name at the top.
2. **Send a request.** Switch to **Client**, paste this and press Enter:
   > Hi, I want a modern website for my restaurant in Bangalore. Customers should be able to order food and book a table. Need it before 20 February. My budget is around 25,000 rupees. We will send the photos.
3. **Check the request.** Switch to **Freelancer** to see what is Confirmed, Unclear and Missing.
4. **Write what you understood.** Paste this, which has one wrong guess on purpose, then press **Summarise and make questions**. Check the result and press **Send to client**:
   > The website has 4 pages: Home, Menu, Gallery and Contact. Customers order food through WhatsApp. Customers book a table with a short form. There is no blog.
5. **Correct the guess.** Switch to **Client**. On the WhatsApp point, choose **Not quite** and write "I want a cart and online payment". Answer the questions, or leave them open. Press **The rest is right**, then **Send review**.
6. **See your Guess Check score.** Switch to **Freelancer** and add the extra hours for the wrong guess.
7. **Finish the brief.** Press **Confirm the details**, **Create the final brief**, **Create brief** and **Confirm and send to client**. Then switch to **Client** and press **Confirm the brief**.

**Client not in the app?** After step 4, press **Copy the list**, send it on WhatsApp or email, and paste their reply back.

## What has been tested

| Check | Result |
|---|---|
| Automated tests | **49 of 49** pass. They cover quotes, lost numbers, "no", swapped roles, pasted replies, hidden contacts, AI failures and approvals. |
| Real AI on 20 test messages | **97.1%** of missing details found (102 of 105), and **0 of 66** Confirmed points without proof. We wrote the messages ourselves, before the run. |
| Screen sizes | The full workflow works at desktop and phone width (375 px) |
| Real AI summaries in stage 2 | **4 of 5** worked, in 3 to 10 seconds. In the fifth, Google was busy and the basic version was used. |
| Real AI on pasted replies | **4 of 4** were matched as expected, in 4 to 10 seconds. One mixed Hindi and English. |
| Real AI briefs in stage 4 | **8 of 11** worked. In the other three, the AI did not answer and every detail was spelled out instead. One of the eight swapped the client and the freelancer, so code now checks for that. |

The last three rows are small trials from development. Full figures: [measured results](docs/AI-Use.md#5-measured-results).

<details>
<summary><b>See all 49 automated tests</b></summary>

These run with `npm test`. They use made-up AI replies, so they are free and give the same result every time.

**Checking quotes**
1. Invented quotes and half words are rejected
2. Capital letters, spacing and quote marks do not break a match, and the original wording is kept
3. If the AI adds something the client did not say, the client's words are used
4. Negative, unsure or vague statements are not marked Confirmed
5. Emails and phone numbers are hidden, while dates stay readable

**Reading a request without AI**

6. The restaurant example is sorted correctly into Confirmed, Unclear and Missing
7. Vague words such as "modern" and "quickly" are flagged
8. Dates, budgets and page counts are read correctly
9. No topic gets more than two questions

**Summarising the freelancer's notes**

10. If the AI changes a number or a "no", the freelancer's own words come back
11. A point with an invented number is dropped
12. Questions are added for gaps, up to five
13. The summary works without AI

**Guess Check and the client's answers**

14. Points and questions are sent, and empty lines are not
15. The score counts every point and question, and adds up the extra hours
16. The client's words are used, and vague answers such as "as soon as possible" stay open
17. Later comments do not change an answer that was already sent
18. A short answer keeps its question, and refused features are left out of the checklist
19. If the client changes an answer, the freelancer has to accept it first
20. An accepted extra comment is added to the answer, not swapped with it
21. A freelancer's suggestion counts only after the client agrees

**A pasted reply**

22. Only words that are really in the reply are used
23. A "yes" that changes the point does not count as a yes
24. Numbered answers such as "1. Yes" are matched without AI
25. A point the client did not answer stays open
26. Contacts in the reply never reach the AI, and it still works when the AI fails

**The final brief**

27. Anything the freelancer edits is marked Proposed
28. Topics nobody mentioned appear as "To be confirmed"
29. The client is asked only about proposed changes, and not again about one they already accepted
30. "No, a cart on the website" is read as something the client wants
31. The AI's wording is used only if every number and "no" is unchanged
32. The AI's wording is never used if it swaps the client and the freelancer
33. The brief remembers who wrote each line

**AI connection and safety**

34. Contacts never reach the AI, and details the client never wrote are dropped
35. A failed AI call is retried, then a second model is tried, then the basic check is used
36. Nothing is sent to the AI in the basic check or without a key
37. Bad input and too many requests are refused
38. The notes summary hides contacts and still works when the AI fails
39. The final brief hides contacts and says when the AI is unavailable
40. The backup AI is used when Gemini is at its limit, and a model at its limit is not asked twice

**Suggestions by kind of business, without AI**

41. 20 sample messages open the right checklist, and nothing the client already said is suggested
42. 54 more messages, written in many ways, are matched to the right kind of business
43. Every suggestion has its own id
44. A picked question is dropped once the client mentions it
45. A suggestion stays out of the brief until the client answers it

**Dashboard**

46. Typed times such as "3 weeks" and "2-3 days" are added up correctly
47. A time that is not clear is left out, not guessed
48. Every client shows the stage they are really in
49. The Test Client has clear, unclear and missing details, and its score is right

</details>

## Honest limits

- **One browser for now.** The Client and Freelancer switch shows both sides on one computer, or you paste the client's reply. There are no accounts or separate logins yet.
- **Hours are estimates.** The freelancer types them. They are not measured.
- **A matching quote is not full understanding.** It proves the client wrote those words. People should still read every label.
- **The kind of business is a guess from words.** On 14 ordinary messages it had not seen, it got 10 right. The freelancer can change it with one click.
- **The basic check** knows common English requests only.
- **The request limit** is counted per server, so it is approximate when hosted.
- **Confirming a brief is not a legal contract.**

## Privacy

- On the free tier, Google may use submitted text to improve its products. The app says this before anything is sent.
- Emails and phone numbers are hidden from the AI. Names and addresses are not detected.
- If you add the optional Groq key, the same text goes to Groq when Gemini fails.
- The basic check sends nothing to an AI.
- There is no database. Clients stay in your browser until you delete them, so anyone using the same browser can see them.

## Repository map

| Path | What it is |
|---|---|
| `src/app/page.tsx` | The sidebar, search and Client or Freelancer switch |
| `src/app/api/` | The four AI steps: `review` (request), `plan` (understanding), `reply` (pasted reply), `brief` (final brief) |
| `src/components/Landing.tsx` | The landing page and the change to the dashboard |
| `src/components/` | The dashboard, the guide and one file for each stage |
| `src/lib/quotes.ts`, `src/lib/review.ts` | Check that every quote is real |
| `src/lib/understanding.ts` | Guess Check: answers, changes and the score |
| `src/lib/reply.ts` | Checks which words of a pasted reply answer which point |
| `src/lib/brief.ts`, `src/lib/document.ts` | Build the brief and check the AI's wording |
| `src/lib/ai.ts` | The free AI models and what happens when they fail |
| `src/components/sample.ts` | The Test Client a first visitor sees |
| `src/lib/checklists.ts` | Suggestions for five kinds of business, without AI |
| `src/app/globals.css` | Colours, fonts and layout |
| `tests/` | Automated tests, and the 20 messages in `tests/accuracy/` |
| `docs/` | [Round 2 report](docs/Round-2.md) · [Research](docs/Research.md) · [AI use](docs/AI-Use.md) · [Product](docs/PRD.md) · [Technical](docs/TRD.md) · [Design](docs/Design.md) · [Plan](docs/Implementation-Plan.md) |

```bash
npm test            # automated tests
npm run typecheck   # types
npm run build       # production version
```

## Built with

- **Libraries:** Next.js, React, TypeScript, Zod and Vitest
- **AI inside the product:** Google Gemini, free tier, with Groq's free plan as an optional backup
- **AI used to build it:** Claude helped with research, planning, code, tests and documentation, with the [Ponytail](https://github.com/DietrichGebert/ponytail) skill used to keep the code short. Google Gemini made the picture that the landing page design is based on.

## Sources

Prices and features change, so check the linked pages for current details.

1. Méndez Fernández et al., [Naming the Pain in Requirements Engineering](https://arxiv.org/abs/1611.10288), Table 9. Survey from 2014/15.
2. [BetterBriefs Project](https://ipa.co.uk/news/betterbriefs), reported by the IPA, 2021. About marketing briefs.
3. Project Management Institute, [Requirements Management: Core Competency for Project and Program Success](https://www.pmi.org/learning/thought-leadership/pulse/core-competency-project-program-success), 2014.
4. Ignition, 2025 agency report, from [Ignition](https://www.ignitionapp.com/blog/preventing-agency-scope-creep) and [The Drum](https://www.thedrum.com/news/2025/05/22/cash-flow-crunch-us-agencies-struggle-grow-late-payments-and-scope-creep-bite). Ignition sells billing software.
5. [HoneyBook pricing](https://www.honeybook.com/pricing)
6. [Bonsai pricing](https://www.hellobonsai.com/pricing)
7. Upwork, [How to post a job](https://www.upwork.com/resources/how-to-post-job-on-upwork)
8. ClickUp Help, [Creative Brief Builder](https://help.clickup.com/hc/en-us/articles/37999668297239-Creative-Brief-Builder)
9. [ChatPRD pricing](https://www.chatprd.ai/pricing)
10. Vijayvargiya et al., [Ambig-SWE: Interactive Agents to Overcome Underspecificity in Software Engineering](https://arxiv.org/abs/2502.13069)
11. NITI Aayog, [India's Booming Gig and Platform Economy](https://pib.gov.in/PressReleasePage.aspx?PRID=1837277), 2022

## Team

**Black Order:** Aariyan Kumar, Jain University, Bangalore. Built solo for HackTheFuture, BuildX.
