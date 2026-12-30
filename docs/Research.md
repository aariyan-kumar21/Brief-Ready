# BriefReady: Research

Related: [Round 2 report](Round-2.md) | [AI use](AI-Use.md) | [PRD](PRD.md) | [25 websites in detail](Website-Research.md)

We did four pieces of research. Each one changed something in the app.

| # | What we looked at | What we found | What it changed in BriefReady |
|---|---|---|---|
| 1 | Studies about unclear requirements | Clients believe their brief is clear, but the people who receive it disagree | **Guess Check**: the client checks what the freelancer understood |
| 2 | Five existing tools | They collect information or write documents. We found no step that checks the freelancer's understanding | We built that step, and left out contracts and payments |
| 3 | A study of AI and unclear instructions | AI often fills gaps without saying so | Every AI point needs a quote, and gaps stay visible |
| 4 | 25 real business websites | The same word means different work. "Booking" can be a time slot, a form or a WhatsApp message | Suggested questions for five kinds of business |

## 1. Is the problem real?

| Finding | Who was asked | Source |
|---|---|---|
| **48%** named incomplete or hidden requirements as a main problem, and **41%** named poor communication with the customer | 228 companies in 10 countries | [NaPiRE survey](https://arxiv.org/abs/1611.10288), Table 9, 2014/15 |
| **80%** of marketers think they write good briefs. Only **10%** of creative agencies agree | 1,700+ people in 70+ countries | [BetterBriefs Project](https://ipa.co.uk/news/betterbriefs), 2021 |
| **47%** of unsuccessful projects miss their goals because of poor requirements management | 2,000+ project professionals | [Project Management Institute](https://www.pmi.org/learning/thought-leadership/pulse/core-competency-project-program-success), 2014 |
| **57%** of agencies lose $1,000 to $5,000 a month to unbilled extra work | 273 agency leaders | [Ignition](https://www.ignitionapp.com/blog/preventing-agency-scope-creep), 2025. Ignition sells billing software. |

**What we took from it:** asking the client for more text is not enough, because clients already think they were clear. Someone has to show them what was understood.

**Limits:** these studies cover software companies, marketing and agencies, not Indian freelancers in particular. Two of them are over ten years old.

## 2. What do other tools do?

We read the public pages of five tools on 29 December 2026.

| Tool | What it does well | What happens to a wrong guess |
|---|---|---|
| [HoneyBook](https://www.honeybook.com/pricing) | Lead forms, proposals, contracts and payments | The client approves a proposal. Its assumptions are not listed one by one. |
| [Bonsai](https://www.hellobonsai.com/pricing) | Questionnaires, contracts and invoices | The client fills in a form. The freelancer's understanding is not checked. |
| [Upwork's job post generator](https://www.upwork.com/resources/how-to-post-job-on-upwork) | Turns one or two sentences into a job post | The client edits an AI draft before a freelancer is involved. |
| [ClickUp's Creative Brief Builder](https://help.clickup.com/hc/en-us/articles/37999668297239-Creative-Brief-Builder) | Writes a brief and notes what is missing | It still writes the brief from the best details available. |
| [ChatPRD](https://www.chatprd.ai/pricing) | Product documents for product managers | The document reflects what one person typed. |

**What we took from it:** do one step well. BriefReady covers the moment before a contract, and does not compete on contracts, payments or lead forms.

**Limits:** we read public pages and did not use paid plans. There are other tools we did not check.

## 3. Can we just let AI write the brief?

[Ambig-SWE](https://arxiv.org/abs/2502.13069) (2025) tested AI coding agents with incomplete instructions. The models struggled to tell clear instructions from incomplete ones. When they asked for the missing details, results improved by up to 74%.

**What we took from it:** the AI must not decide alone what is clear. In BriefReady, code checks every quote, a fixed list finds what is missing, and people answer the questions. See [AI use](AI-Use.md).

**Limit:** the study is about coding tasks, not client briefs.

## 4. What do real business websites have?

A client who writes "a website for my restaurant" rarely says what it needs. So we studied **25 real websites**, 5 for each type, on 29 December 2026. 18 are Indian.

| Type | Websites studied | Main lesson |
|---|---|---|
| Restaurant | Toit, Dishoom, The Bombay Canteen, Burma Burma, Karim's | "Online ordering" may mean their own cart, Swiggy or Zomato |
| Online shop | Blue Tokai, Nicobar, Chumbak, Okhai, Phool | Return rules ranged from 7 to 30 days, so the client must decide |
| Portfolio | Brittany Chiang, Jessica Hische, Joseph Radhik, Robb Owen, Malika Favre | The goal decides the content: finding a job or finding clients |
| Clinic | The White Tusk, Partha Dental, Clove Dental, Kaya Clinic, Apollo Clinic | All five have an appointment form, but only three let you pick a date or time |
| Salon | Play Salon, HOB Salons, Headmasters, Lakmé Salon, Geetanjali Salon | Prices, deposits and stylist choice change how booking is built |

**How we did it:** we read public pages, used a script to look for features, then checked doubtful results by hand. We sent no orders, bookings or forms, and copied no text, pictures or code.

**What we built from it:** stage 1 shows questions under "Suggested, not mentioned by the client". The freelancer picks which ones to ask. This uses word matching and no AI, so it is free and also works when the AI is down.

**Full tables, questions and limits:** [Website research](Website-Research.md).

## 5. Choosing the AI

In Round 1 we said we would choose the AI by testing quote accuracy, speed and cost. This is what we did:

| Question | Result |
|---|---|
| Cost | Only models on Google's free tier were considered, checked in Google's documentation on 28 December 2026 |
| Speed | `gemini-3.5-flash-lite` answered 3 of 3 timing requests in 1 to 2 seconds. The two larger free models failed all 3, because they were overloaded. |
| Quote accuracy | Measured on 20 messages after choosing the model. See [AI use, section 5](AI-Use.md#5-measured-results). |

We did not compare the accuracy of several models with each other.

## 6. What we have not researched yet

- **No freelancer has tested the app yet.** Our target is feedback from at least five.
- We have not measured how many hours BriefReady saves.
