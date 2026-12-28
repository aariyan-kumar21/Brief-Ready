# BriefReady: Design

Related: [PRD](PRD.md) | [TRD](TRD.md) | [Implementation plan](Implementation-Plan.md)

**Approach:** a neo-brutalist dashboard with two sides, Client and Freelancer, based on reference images chosen by Aariyan on 28 December 2026. It replaced the earlier designs.

## 1. Design principles

1. **Show the proof.** Every confirmed point sits next to the client's words.
2. **One conversation per client.** Everything about a client stays in one place, in order.
3. **Plain words.** A first-time visitor understands every label.
4. **Never hide uncertainty.** Unclear and missing details are as visible as confirmed ones.
5. **The person decides.** Every AI result can be corrected.

## 2. Page structure

```text
 BriefReady      | Test Cafe                    [Client 1] [Freelancer]
 Dashboard       |
 Add client      | ~~~~~~~~~ Stage 1: What they asked for ~~~~~~~~~
                 | "Build a website where customers can order food."
 Test Cafe       | [ Confirmed ]   [ Unclear ]   [ Missing ]
 Spice Garden    | ~~~~~~~~~ Stage 2: What you understood ~~~~~~~~~
                 | [ I think you want...            ] [ Hours ]
 Switch side     |                                    [ Send to client ]
```

- **Sidebar, freelancer:** a floating dark panel with rounded corners, based on Aariyan's second reference image. It opens the dashboard, adds a client or opens one, and marks new activity. The current side and a switch button are at the bottom. The small handle on its left hides it.
- **Dashboard:** a card for every client with progress and next step.
- **Sidebar, client:** only their own project and its stages.
- **Top right:** the Client and Freelancer buttons, with a count of new activity on the other side.
- **Notification:** a yellow pop-up with a button to switch sides.
- **Wavy line:** separates every stage and carries its name.

## 3. The stages

| Stage | Client sees | Freelancer sees |
|---|---|---|
| 1. Request | A text box and three examples | The request with marked words, and three colour blocks |
| 2. Understanding | Each point with "Yes, that's right" and "Not quite", plus comments | A form with one box for each open point |
| 3. Comparison | Nothing | Right, different and wasted hours, then both versions side by side |
| 4. Final brief | Nothing | An editable brief and a deliverables checklist |

The freelancer's hours never appear on the client side.

## 4. Labels

Colour is never the only signal. Each label also has text.

| Label | Meaning shown to the user |
|---|---|
| **Confirmed** | The client said this |
| **Unclear** | The client mentioned this, but it could mean several things |
| **Missing** | The client did not mention this |
| **Client agreed** | The freelancer's guess, confirmed by the client |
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
| Request not checked | "This request has not been checked yet", with a button to try again |
| Waiting | Who has to act next |
| Not answered | The question stays in the brief as "To be confirmed" |
| Copied | "Copied" for two seconds. If copying fails, the text is selected for manual copying. |

## 6. Style

Every colour is a variable at the top of `src/app/globals.css`.

| Element | Value |
|---|---|
| Theme | White page with a dark sidebar |
| Page and sidebar | White and charcoal `#2b2a27` |
| Main buttons | Coral, `#ff6a45`, with dark text and a hard shadow |
| Confirmed or right | Green, `#aeeec0` |
| Unclear or different | Purple, `#d6bbff` |
| Missing | Yellow, `#ffd66b` |
| Client's comments | Blue, `#b8e4ff` |
| Outlines | 1.5 px, near black |
| Font | Outfit, 16 px, line height 1.5 |

## 7. Phone layout

- The client list and the chat are separate views, with a back button.
- Colour blocks and both versions stack in one column.
- The text box stays at the bottom.
- Nothing scrolls sideways at 375 px.

## 8. Accessibility

- Every input has a visible label.
- The whole workflow can be completed with a keyboard, with visible focus.
- Text contrast is at least 4.5 to 1.
- Results and errors are announced to screen readers.
- Reduced motion settings are respected.

