# BriefReady: Design

**Live app:** [briefready-blackorder.vercel.app](https://briefready-blackorder.vercel.app)

Related: [Round 2 report](Round-2.md) | [PRD](PRD.md) | [TRD](TRD.md) | [Implementation plan](Implementation-Plan.md)

**Approach:** a light dashboard with two sides, Client and Freelancer, based on two reference images chosen by Aariyan on 28 December 2026. The layout, black sidebar and pastel cards come from a medical dashboard. The black outlines, hard shadows and tabs come from a neubrutalist app. It replaced the earlier designs.

## 1. Design principles

1. **Show the proof.** Every confirmed point sits next to the client's words.
2. **One conversation per client.** Everything about a client stays in one place, in order.
3. **Plain words.** A first-time visitor understands every label.
4. **Never hide uncertainty.** Unclear and missing details are as visible as confirmed ones.
5. **The person decides.** Every AI result can be corrected.

## 2. Page structure

```text
 (BR logo)       | [ Search...            ]     [Client 1] [Freelancer]
 Dashboard       | Test Cafe
 Add client      | [ Request | Understanding | Comparison | Brief ]
                 | ~~~~~~~~~ Stage 1: What they asked for ~~~~~~~~~
                 | "Build a website where customers can order food."
 Test Cafe       | [ Confirmed ]   [ Unclear ]   [ Missing ]
 Spice Garden    | ~~~~~~~~~ Stage 2: What you understood ~~~~~~~~~
                 | Missing: Pages, Budget   Unclear: modern
                 | [ Everything you understood...            ]
                 | [ Points and questions to check ]
 Switch side     |                                    [ Send to client ]
```

- **Sidebar, freelancer:** a slim strip of icons that opens over the page on hover or keyboard focus. It lists the dashboard, every client and then the plus to add one, and marks new activity. The current side and a switch button are at the bottom.
- **Search bar:** finds clients by name, request or feature, and shows them on the dashboard.
- **Dashboard:** a greeting, a card for every client with the stage they are in, then four boxes with totals and a line drawing each. Each client card is a small map read from top to bottom: a pin for every stage on a winding road that is dotted ahead and solid once passed. The Add client card is the same size as a client card. On the first visit there is a Test Client, filled in up to stage 3, so nobody starts with an empty app. Once it is deleted it does not come back. Without clients the Add client card takes the full width, below a short message, and the four boxes show zeros. Every stage has its own pastel: blue for the request, butter for understanding, lilac for comparison and time, mint for the final brief. All numbers come from the saved clients.
- **Stage tabs, freelancer:** jump to a stage and show which one is being read. Stages that have not started are disabled. Scrolling down hides the search bar and client name so only the tabs stay on top. Scrolling back up shows them again.
- **Sidebar, client:** a slim strip that never changes size. A round icon for each project switches between them. Below are the three stages as connected circles: a solid line after a finished stage, a dotted line after the others, and the current stage highlighted.
- **Top right:** the Client and Freelancer buttons, with a count of new activity on the other side.
- **Notification:** a pop-up at the top right with a button to switch sides.
- **Wavy line:** separates every stage and carries its name.

### Landing page

It opens first, and follows a picture Aariyan made with Google Gemini and provided on 31 December 2026. The app opens at `#app`, so a refresh stays there and the Back button or the BR logo returns to the landing page.

- **Top bar:** one white bar with the logo, Dashboard, Freelancer and Client. **Get started** stands beside it.
- **First screen:** the headline, **Start free** and **Guide me**, next to two cards from the dashboard.
- **4 Simple Stages:** a road that draws itself once when it comes into view.
- **Three pillars:** capture requests, check alignment, finalize and hand off.
- **Last card:** a client asks for something "modern" and a freelancer does not understand.
- **Change to the dashboard:** scrolling on grows the green card until it fills the screen and both people smile, "On the same page." Then it lifts like a cover and the dashboard is underneath. The buttons play the same change. With reduced motion, the app opens at once.
- **Guide me:** opens the Test Client with a small card for each of the four stages.

### Client side

- **First visit:** three coloured steps show what will happen, then three examples to start from.
- **Overview:** one card says what to do next, with one button. Beside it are the answers given so far and the time to build.
- **Three stages:** Your request, Is this right? and Your brief. The comparison is for the freelancer only, so the client never sees that stage.
- **Sent answers** stand side by side, two in a row on a computer.

## 3. The stages

| Stage | Client sees | Freelancer sees |
|---|---|---|
| 1. Request | A text box and three examples | The request with marked words, and three colour blocks |
| 2. Understanding | Each point with "Yes, that's right" and "Not quite". Answers are saved with Enter or a tick, and can be edited. Once sent, everything is locked until the client chooses "Edit responses" at the top | What is missing, unclear and confirmed, one large text box, then editable points and questions. After sending: "Copy the list", a box to paste the client's reply, and the matched answers to check |
| 3. Comparison | Nothing | Right, different and extra time, then both versions side by side with changes to accept |
| 4. Final brief | The finished brief as a document, with "Yes, this is okay" and "No, request change" on each proposed change (a text box opens right there), then "Confirm the brief" or "Request changes" | Editable details, a choice to summarise or spell out everything, a preview, then "Confirm and send to client" |

The client sees the time to build. The extra hours for changes never appear on the client side.

## 4. Labels

Colour is never the only signal. Each label also has text.

| Label | Meaning shown to the user |
|---|---|
| **Confirmed** | The client said this |
| **Unclear** | The client mentioned this, but it could mean several things |
| **Missing** | The client did not mention this |
| **Client agreed** | The freelancer's point or suggested change, accepted by the client |
| **Client's words** | The client explained this in a comment |
| **Needs answer** | Shown as "To be confirmed" in the copied brief |
| **Proposed** | Added or changed by you, not agreed yet |

## 5. States

| State | What the user sees |
|---|---|
| Empty | A short question and three examples |
| Loading | "Reading the message…" and the original text stays visible |
| AI unavailable | "The AI is unavailable, so we used the basic check. Please review it carefully." |
| Too many requests | "Too many requests. Try again in a minute, or use the basic check." |
| Message too short or long | The limit, shown above the text box |
| Summary fails when one already exists | The old summary is kept, with a message to try again |
| Request not checked | "This request has not been checked yet", with a button to try again |
| Waiting | Who has to act next |
| Reading a pasted reply | "Reading, please wait…", then "4 of 5 answered" with the matched words marked in the reply |
| Pasted reply, AI unavailable | "Only answers that start with their number were matched" |
| Not answered | The point or question stays in the brief as "To be confirmed" |
| Download PDF | The browser's print window opens. The page has only the brief on A4, and says "not confirmed yet" until the client confirms it. |
| Copied | "Copied" for two seconds. If copying fails, the text is selected for manual copying. |

## 6. How the design changed

| Version | Why it changed |
|---|---|
| Separate steps, one screen each | It was hard to follow one client from start to finish |
| Dashboard with one chat per client | The two sides were not clear |
| Client and Freelancer sides, dark theme | It did not match the look Aariyan wanted |
| Light page, pastel cards, black outlines | **Kept.** Each colour has a meaning |
| Roadmap on every client card | Added so each client's stage is visible at a glance |

## 7. Style

Every colour is a variable at the top of `src/app/globals.css`.

| Element | Value |
|---|---|
| Theme | Light only |
| Page | Cream, `#fbf5e6`, with no frame |
| Cards | White, with a black outline |
| Raised items | Hard black shadow with no blur |
| Sidebar | Black, with pink for the selected row |
| Main buttons and selected tabs | Lavender, `#b9a7f8` |
| Confirmed or right | Mint green, `#bce6c5`, for settled |
| Unclear or different | Soft amber, `#fde3a0`, for take care |
| Missing or needs answer | Coral, `#f9bdb0`, for not there |
| Client's words | Blue, `#b4c9ef` |
| Font | Instrument Sans, 16 px, line height 1.5 |

## 8. Phone layout

- The sidebar stays open above the dashboard, because phones have no hover.
- The client list and the chat are separate views, with a back button.
- Colour blocks and both versions stack in one column.
- The text box stays at the bottom.
- Nothing scrolls sideways at 375 px.

## 9. Accessibility

- Every input has a visible label.
- The whole workflow can be completed with a keyboard, with visible focus.
- Text contrast is at least 4.5 to 1.
- Results and errors are announced to screen readers.
- Reduced motion settings are respected.

## 10. Planned for Round 3

Not built yet. Each screen will use the same style and colours.

| Screen | What it shows |
|---|---|
| **Client's link** | Only the client's side, made for a phone, with no sidebar, no switch and no hours |
| **Reference links and moodboard** | Small previews under the client's message, next to the vague word they explain |
| **Voice note** | An upload button in stage 1, then the text to check before sending |
| **Change Check** | Three blocks: green for already included, yellow for new work, coral for conflicts |
| **Brief versions** | v1 and v1.1, each with a PDF button and the time the client confirmed it |
| **Guessing habits and scope report** | First guesses that were right, topics often guessed wrong and hours avoided. A clear "Sample data" label shows while Sample History is on. |
