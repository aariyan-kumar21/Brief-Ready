# BriefReady: Design

Related: [PRD](PRD.md) | [TRD](TRD.md) | [Implementation plan](Implementation-Plan.md)

**Approach:** a light dashboard for the freelancer. Clients are listed on the left, and each client opens as a chat, chosen by Aariyan on 28 December 2026. It replaced the first five-step page.

## 1. Design principles

1. **Show the proof.** Every confirmed point sits next to the client's words.
2. **One conversation per client.** Everything about a client stays in one place, in order.
3. **Plain words.** A first-time visitor understands every label.
4. **Never hide uncertainty.** Unclear and missing details are as visible as confirmed ones.
5. **The person decides.** Every AI result can be corrected.

## 2. Page structure

```text
BriefReady      | Spice Garden                      [Brief] [Delete] | Project brief  [Copy]
[+ New client]  |                                                    |
Overview        |                     "Build a website where..."     | Features    ANSWERED
                | I found 1 clear, 1 unclear and 7 missing details.  | Deadline    NEEDS ANSWER
Clients         | [ Clear / Not clear yet / Not mentioned ]          | Budget      PROPOSED
Spice Garden    | [ Guess Check: questions, guesses, hours ]         |
  2 still open  |                     "They should add items..."     | Deliverables checklist
Client 1        | [ 1 of 2 guesses wrong | 20 h at risk ]            |
                | [ Paste the reply from Spice Garden         Send ] |
```

- **Sidebar:** add a client, open the overview, or open a client. Each client shows its next step.
- **Overview:** every client with next step, settled details and rework at risk.
- **Chat:** the main area. It works like a normal AI chat.
- **Brief:** opens beside the chat and updates by itself.

Round 3 adds a separate page for the client.

## 3. The chat, step by step

1. **Empty chat:** asks "What did Client 1 ask for?" and offers three examples.
2. **Request pasted:** it appears as a bubble with the clear and unclear words marked.
3. **Review:** details are grouped as Clear, Not clear yet and Not mentioned. Labels can be changed and details removed.
4. **Guess Check:** up to five questions, each with a guess and hours to redo. The questions can be reworded, then locked and copied.
5. **Reply pasted:** the text box asks for the client's reply once the guesses are locked.
6. **Comparison:** shows wrong guesses and hours at risk first, then each answer, which can be overruled.
7. **More messages:** more of the request can be pasted before locking, and more replies after it.

The text box also chooses between AI review and the basic check, and says when text goes to Google. Enter sends, and Shift with Enter adds a line.

## 4. Labels

Colour is never the only signal. Each label also has text.

| Label | Meaning shown to the user |
|---|---|
| **Confirmed** | The client said this |
| **Unclear** | The client mentioned this, but it could mean several things |
| **Missing** | The client did not mention this |
| **Answered** | The client answered this in their reply |
| **To be confirmed** | Still needs an answer |
| **Proposed** | Added or changed by you, not agreed yet |

## 5. States

| State | What the user sees |
|---|---|
| Empty | A short question and three examples |
| Loading | "Reading the message…" and the original text stays visible |
| AI unavailable | "The AI is unavailable, so we used the basic check. Please review it carefully." |
| Too many requests | "Too many requests. Try again in a minute, or use the basic check." |
| Message too short or long | The limit, shown above the text box |
| Nothing confirmed | "0 clear" and the questions to ask |
| Not answered | The question stays in the brief as "To be confirmed" |
| Needs review | "We could not match this to the reply." The freelancer chooses Match or Different. |
| Copied | "Copied" for two seconds. If copying fails, the text is selected for manual copying. |

## 6. Style

Every colour is a variable at the top of `src/app/globals.css`.

| Element | Value |
|---|---|
| Theme | Light only |
| Page and sidebar | White and `#f6f5f9` |
| Main colour | Purple, `#6a3fa0` |
| Clear | Green, `#dcf3dc` |
| Unclear | Light purple, `#ede0f8` |
| Missing or different | Pink, `#fbe0e1` |
| Font | Figtree, 16 px, line height 1.55 |

## 7. Phone layout

- The client list and the chat are separate views, with a back button.
- The brief covers the chat when opened.
- The text box stays at the bottom.
- Nothing scrolls sideways at 375 px.

## 8. Accessibility

- Every input has a visible label.
- The whole workflow can be completed with a keyboard, with visible focus.
- Text contrast is at least 4.5 to 1.
- Results and errors are announced to screen readers.
- Reduced motion settings are respected.

