# BriefReady

BriefReady turns a client's message into a clear project brief. It shows what is confirmed, unclear and missing, with the client's own words as proof. **Guess Check** then compares what the freelancer understood with what the client actually wants, before any work starts.

Built by **Aariyan Kumar** (team Black Order) for HackTheFuture, BuildX.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer.

1. Install the packages: `npm install`
2. Copy `.env.example` to a new file named `.env.local`
3. Paste your Gemini key after `GEMINI_API_KEY=` and save
4. Start the site: `npm run dev`
5. Open http://localhost:3000

The site also works without a key. It then uses the basic check, which has no AI.

**To avoid any charge,** create the key in a Google project with no billing account.

## Where to find things

| I want to change... | Open |
|---|---|
| The API key | `.env.local` (private, never uploaded) |
| Colours, fonts and layout | `src/app/globals.css` |
| The sidebar, search and Client or Freelancer switch | `src/app/page.tsx` |
| The dashboard | `src/components/Dashboard.tsx` |
| Each stage of the chat | `src/components/`, one file per stage |
| The instructions given to the AI | `src/app/api/review/route.ts` |
| The rules that check quotes | `src/lib/quotes.ts` and `src/lib/review.ts` |
| The questions and topics | `src/lib/types.ts` |
| The free AI models | `src/lib/gemini.ts` |
| Tests | `tests/` |
| Plans and design | `docs/` |

## How it works

The buttons at the top right switch between the **Client** and **Freelancer** sides. A wavy line separates each stage.

1. **Request:** the client describes what they want. Gemini suggests points for the freelancer. Code accepts one only if its quote is really in the message, then adds vague words and missing topics.
2. **Understanding:** the freelancer writes everything they understood in one text box. AI turns it into points and questions, and the freelancer checks them before sending. The client confirms each point, or says what they want instead, and answers the questions.
3. **Comparison:** only the freelancer sees what they got right, what was different, and the extra time for changes. Each side accepts the changes the other side asks for.
4. **Final brief:** agreed details and the client's own words are filled in. Everything else stays "To be confirmed". The freelancer creates a formatted brief, summarised by AI or spelled out in full, and sends it. The client accepts or refuses each proposed change, then confirms the brief or asks for changes.

If the AI fails, it retries, tries a second free model, and then uses the basic check.

## Privacy

- On the free tier, Google may use submitted text to improve its products. The page says this before anything is sent.
- Emails and phone numbers are hidden from the AI. Names and addresses are not detected.
- The basic check sends nothing to an AI.
- There is no database. Clients are saved in your browser until you delete them, so anyone using the same browser can see them.

## Known limits

- Both sides run in the same browser. The switch shows the workflow, but there are no accounts or separate logins yet.
- The hours come from the freelancer's own estimates. They are not measured.
- A matching quote proves the client wrote the words, not that the AI understood them. People should always check the labels.
- The basic check knows common English requests only.
- The request limit is counted per server, so it is approximate when hosted.

## Tools and AI use

- **Libraries:** Next.js, React, Zod, Vitest and TypeScript
- **AI inside the product:** Google Gemini, free tier
- **AI used to build it:** Claude helped with research, planning, code, tests and documentation, with the [Ponytail](https://github.com/DietrichGebert/ponytail) skill used to keep the code short

## Checks

- `npm test` runs the automated tests
- `npm run typecheck` checks the types
- `npm run build` makes the production version
