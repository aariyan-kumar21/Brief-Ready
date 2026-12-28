# BriefReady: Design

Related: [PRD](PRD.md) | [TRD](TRD.md) | [Implementation plan](Implementation-Plan.md)

**Approach:** the workflow is built first with a clean, simple look. Aariyan's own UI design is then applied on top. This document fixes what each screen must do, not its final appearance.

## 1. Design principles

1. **Show the proof.** Every confirmed point sits next to the client's words.
2. **One main action per screen.** The next step is always obvious.
3. **Plain words.** A first-time visitor understands every label.
4. **Never hide uncertainty.** Unclear and missing details are as visible as confirmed ones.
5. **The person decides.** Every AI result can be corrected.

## 2. Page structure

One page with five steps. Users can go back without losing work.

```text
BriefReady
1 Message  >  2 Review  >  3 Your guesses  >  4 Client reply  >  5 Brief
-------------------------------------------------------------------------
                         Current step
-------------------------------------------------------------------------
Back                                                  Main action button
```

Round 3 adds a separate page for the client.

## 3. Screens

### Step 1: Message

```text
Paste your client's message
[ Large text box                                             ]
Try an example

( ) AI review      Finds more detail. Text is sent to Google.
( ) Basic check    Uses simple rules. Nothing is sent to an AI.

Please remove names, passwords and private details.
                                              [ Review message ]
```

### Step 2: Review

```text
Client's message            | Confirmed 1 | Unclear 1 | Missing 7
                            |
"[Build a website] where    | CONFIRMED  A website
customers [can order food]" |            "Build a website"
                            | UNCLEAR    How ordering works
                            |            "can order food"
                            | MISSING    Launch date
                                                  [ Check my guesses ]
```

- Selecting a point highlights its quote in the message.
- Vague words are underlined, with a short reason.
- Each point has controls to change its label or remove it.

### Step 3: Your guesses

```text
What would you have assumed?

1. How should customers order and pay?
   Your guess            [ Orders by WhatsApp        ]
   Hours to redo it      [ 20 ]

[ Copy questions for client ]                  [ Lock my guesses ]
```

Text beside the button: "Lock these before you read the reply, so the comparison is fair."

### Step 4: Client reply

```text
Paste your client's reply
[ Large text box                                             ]
                                                      [ Compare ]

1 of 5 guesses was wrong                         20 hours at risk

DIFFERENT   How should customers order and pay?
            You guessed:   Orders by WhatsApp
            Client said:   "add items to a cart and pay online"
            [ Match ] [ Different ]
```

This is the main moment of the demo, so the result gets the most visual weight. The hours are labelled "based on your estimates".

### Step 5: Brief

```text
Project brief                                          [ Copy brief ]

Features         Cart and online payment               ANSWERED
Deadline         To be confirmed                       NEEDS ANSWER
Budget           [ editable line ]                     PROPOSED

Deliverables checklist
[ ] A website
[ ] Cart and online payment
```

## 4. Labels

Colour is never the only signal. Each label also has text and an icon.

| Label | Meaning shown to the user | Icon |
|---|---|---|
| **Confirmed** | The client said this | Tick |
| **Unclear** | The client mentioned this, but it could mean several things | Question mark |
| **Missing** | The client did not mention this | Empty circle |
| **Answered** | The client answered this in their reply | Speech bubble |
| **To be confirmed** | Still needs an answer | Clock |
| **Proposed** | Your suggestion, not agreed yet | Pencil |
| **Edited** | You changed this line | Small text marker |

## 5. States

| State | What the user sees |
|---|---|
| Empty | A short instruction and "Try an example" |
| Loading | "Reading the message…" and the original text stays visible |
| AI unavailable | "The AI is unavailable, so we used the basic check. Please review it carefully." |
| Too many requests | "Too many requests. Try again in a minute, or use the basic check." |
| Message too short or long | The limit, shown beside the text box |
| Nothing confirmed | "Nothing is clear enough to confirm yet. Start with these questions." |
| Not answered | The question stays in the brief as "To be confirmed" |
| Needs review | "We could not match this to the reply." The freelancer chooses Match or Different. |
| Copied | "Copied" for two seconds. If copying fails, the text is selected for manual copying. |

## 6. Starting style

All values are CSS variables in one file, so the final design can replace them.

| Element | Starting value |
|---|---|
| Background and text | White and near black |
| Confirmed | Green, `#BFEFC0` |
| Unclear | Purple, `#E3C5F5` |
| Missing | Pink, `#F6C1C4` |
| Text on colours | Near black, `#111111` |
| Font | System sans serif |
| Body text | 16 px, line height 1.5 |
| Spacing | 4, 8, 16, 24, 32 and 48 px |
| Corners | 12 px |

The three colours match the Round 1 deck. The doodle style itself is optional and depends on the final UI.

## 7. Phone layout

- Columns stack, with the client's message first and the review below.
- Buttons are at least 44 px high.
- The main action stays at the bottom of the step without covering content.
- Nothing scrolls sideways at 360 px.

## 8. Accessibility

- Every input has a visible label.
- The whole workflow can be completed with a keyboard, with visible focus.
- Text contrast is at least 4.5 to 1.
- Moving to a new step puts focus on its heading.
- Results and errors are announced to screen readers.
- Reduced motion settings are respected.

## 9. Needed from Aariyan for the final UI

- A reference image, sketch or link
- Preferred colours and fonts
- Doodle style from the deck, or something new
- Logo, if there is one
