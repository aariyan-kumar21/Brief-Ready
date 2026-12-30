# BriefReady: How AI is used

Related: [Round 2 report](Round-2.md) | [Research](Research.md) | [TRD](TRD.md)

**The rule: AI suggests, code checks, people decide.** The AI never marks anything as agreed, never answers for the client and never sends anything.

## 1. The four AI steps

| Step | When | What the AI does | What code checks afterwards | Who decides |
|---|---|---|---|---|
| **Read the request** `/api/review` | Stage 1 | Lists what the client said, each point with a quote | The quote must be in the message, or the point is thrown away. Code finds vague words and missing topics itself. | The freelancer can correct every label |
| **Tidy the notes** `/api/plan` | Stage 2 | Turns the freelancer's rough notes into clear points and up to five questions | If a number changed or a "no" was lost, the freelancer's own words come back | The freelancer edits everything before sending |
| **Read the reply** `/api/reply` | Stage 2, only if the client answers outside the app | Finds which part of the pasted reply answers which point | Only the client's exact words are kept. "Yes, but..." never counts as a yes. | The freelancer checks the matches before using them |
| **Word the brief** `/api/brief` | Stage 4 | Rewrites agreed details as clear sentences and adds a short overview | Every number, every "no" and who does what must stay the same, or the original wording is used | The client confirms the final brief |

## 2. What uses no AI

- Finding missing topics, choosing and ordering questions
- Suggestions for five kinds of business
- Guess Check: the score, the comparison and the extra hours
- Deciding which details are agreed, proposed or still open
- The dashboard, search and notifications

These are plain functions, so they give the same result every time and can be tested.

## 3. Example: how a wrong AI answer is stopped

The client wrote: *"You buy the domain, we will pay for it."*

During testing the AI once turned this around and wrote that the client buys the domain. We fixed it in three places:

1. Each line now says who wrote it, so the AI knows who "you" and "we" are.
2. The instructions explain this with an example.
3. Code compares who does what before and after. If the AI names someone differently, its sentence is not used.

Two automated tests now cover this.

## 4. Models, cost and failures

| Order | Model | Why |
|---|---|---|
| 1 | Google `gemini-3.5-flash-lite` | Free tier, and the fastest in our test |
| 2 | Groq `openai/gpt-oss-120b` if a key is set, otherwise the first model again | A different company, so one outage does not stop the app. Tested on 30 December 2026: all four AI steps answered, in 1 to 2 seconds. One example each. |
| 3 | Google `gemini-3.8-flash` | Free tier, second Google model |
| 4 | **Basic check, without AI** | The whole workflow can still be finished |

- Only models that are free to use are in the code. A setting or request cannot change them.
- The app always says when the AI was not available.
- Each visitor can make 10 AI requests a minute, to protect the free limit.

## 5. Measured results

**Reading the request: 20 test messages, 30 December 2026**

The expected answers were written before the first run. The messages are in [`tests/accuracy/messages.json`](../tests/accuracy/messages.json) and every result is in [`result-ai.json`](../tests/accuracy/result-ai.json).

| Measure | Round 1 target | With AI | Basic check, no AI |
|---|---|---|---|
| Points marked Confirmed without proof | 0 | **0 of 66** | 0 of 30 |
| Missing details found | 90% | **97.1%** (102 of 105) | 100% (105 of 105) |
| Details wrongly called missing | No target | **2** | 30 |
| Time for one message | Under 10 seconds | 2.5 seconds in the middle, 7.4 at most | Under 1 second |

- **Why the basic check is not better:** it finds every gap because it calls too much missing. It overlooked 30 details the client had given. The AI overlooked 2.
- **What the AI got wrong:** it did not list a missing deliverable (message 9), a missing responsibility (13) and missing pages (19). It called pages (8) and features (11) missing although the client had mentioned them.
- **Limits:** this was one run. We wrote the messages ourselves with Claude's help, they are not from real clients, and only one mixes Hindi and English. "Proof" means the quote is in the message. It does not prove the label is right.

To repeat it, start the app and run `node tests/accuracy/run.mjs`.

**Smaller trials during development**

| Step | Result |
|---|---|
| Tidy the notes | 4 of 5 worked, in 3 to 10 seconds. In the fifth, Google was busy and the basic version was used. |
| Read the reply | 4 of 4 replies were matched as expected, in 4 to 10 seconds. One mixed Hindi and English. |
| Word the brief | 8 of 11 worked. In the other three, the AI did not answer and every detail was spelled out. One of the eight swapped the client and the freelancer, which led to the fix above. |

These are small trials and not a promise for every message.

## 6. Privacy

- The app says that text goes to Google, with Groq as a backup, before anything is sent. **On the free tier, Google may use it to improve its products.**
- Email addresses and phone numbers are hidden before sending. Names and addresses are not detected.
- People can turn the AI off. Then nothing leaves the app.
- Client text is treated as data. The instructions tell the AI to ignore commands inside it, and the code checks still apply.
- API keys stay on the server and are never in the repository.

## 7. AI planned for Round 3

Not in the app yet.

| Step | What the AI will do | What stops a mistake |
|---|---|---|
| **Voice notes** | Turn a client's voice note into text with Groq's `whisper-large-v3-turbo` | The client checks the text before it is used, and the normal quote checks follow |
| **Change Check** | Suggest which parts of a new message are already included, new, or in conflict with the agreed brief | Quotes are checked by code, and both sides must agree |

- **Privacy:** contact details cannot be hidden inside a recording before it is sent, so the app must say this first.
- The guessing habits and scope report will use no AI.

## 8. AI used to build BriefReady

**Claude** (Anthropic) helped with research, planning, code, tests, documentation and testing. The [Ponytail](https://github.com/DietrichGebert/ponytail) skill was used to keep the code short. **Google Gemini** made the picture that the landing page design is based on. The page itself was then built in code with Claude.

**Aariyan Kumar** chose the problem, picked Guess Check as the main feature, decided the workflow and what each stage should do, chose the design direction and references, approved or rejected each change, and tested the app.
