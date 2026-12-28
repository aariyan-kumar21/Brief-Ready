# BriefReady: Design

Related: [PRD](PRD.md) | [TRD](TRD.md) | [Implementation plan](Implementation-Plan.md)

**Approach:** a dark dashboard with two sides, Client and Freelancer, based on a reference image chosen by Aariyan on 28 December 2026. It replaced the earlier designs.

## 1. Design principles

1. **Show the proof.** Every confirmed point sits next to the client's words.
2. **One conversation per client.** Everything about a client stays in one place, in order.
3. **Plain words.** A first-time visitor understands every label.
4. **Never hide uncertainty.** Unclear and missing details are as visible as confirmed ones.
5. **The person decides.** Every AI result can be corrected.

## 2. Page structure

```text
 (plane)         | [ Search...            ]     [Client 1] [Freelancer]
 Dashboard       | Test Cafe
 Add client      | ~~~~~~~~~ Stage 1: What they asked for ~~~~~~~~~
                 | "Build a website where customers can order food."
 Test Cafe       | [ Confirmed ]   [ Unclear ]   [ Missing ]
 Spice Garden    | ~~~~~~~~~ Stage 2: What you understood ~~~~~~~~~
                 | [ I think you want...            ] [ Hours ]
 Switch side     |                                    [ Send to client ]
```

- **Sidebar, freelancer:** a slim strip of icons that opens over the page on hover or keyboard focus. It opens the dashboard, adds a client or opens one, and marks new activity. The current side and a switch button are at the bottom.
- **Search bar:** finds clients by name, request or feature, and shows them on the dashboard.
- **Dashboard:** a card for every client with progress and next step.
- **Sidebar, client:** only their own project and its stages.
- **Top right:** the Client and Freelancer buttons, with a count of new activity on the other side.
- **Notification:** a pop-up with a button to switch sides.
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
| Theme | Dark only |
| Page | Dark purple, `#35233a` to `#1c1220`, with no frame |
| Cards | Solid black, with a thin light outline |
| Sidebar | Near black, slightly see-through |
| Selected items | Mauve gradient that fades to dark |
| Main buttons | Orchid gradient, `#a1549a` to `#8b4683` |
| Confirmed or right | Green, `#5fd89a` |
| Unclear or different | Pink, `#e3a6d8` |
| Missing or needs answer | White |
| Font | Poppins, 15 px, line height 1.55 |

## 7. Phone layout

- The sidebar stays open above the dashboard, because phones have no hover.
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

