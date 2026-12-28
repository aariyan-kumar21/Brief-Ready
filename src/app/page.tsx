"use client";

import { useEffect, useRef, useState } from "react";
import { BriefStep } from "@/components/BriefStep";
import { GuessStep } from "@/components/GuessStep";
import { MessageStep } from "@/components/MessageStep";
import { ReplyStep } from "@/components/ReplyStep";
import { ReviewStep } from "@/components/ReviewStep";
import { START, type State } from "@/components/state";

const STEPS = [
  { name: "Message", title: "Paste your client's message", Screen: MessageStep },
  { name: "Review", title: "What is clear, and what is not", Screen: ReviewStep },
  { name: "Your guesses", title: "What would you have assumed?", Screen: GuessStep },
  { name: "Client reply", title: "Compare your guesses with the reply", Screen: ReplyStep },
  { name: "Brief", title: "Your project brief", Screen: BriefStep },
];
const SAVED = "briefready-v1";

export default function Home() {
  const [state, setState] = useState<State | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastStep = useRef<number | null>(null);

  // Work stays in this browser tab only, and is gone when the tab closes.
  useEffect(() => {
    try {
      setState({ ...START, ...JSON.parse(sessionStorage.getItem(SAVED) ?? "{}") });
    } catch {
      setState(START);
    }
  }, []);
  useEffect(() => {
    if (!state) return;
    try {
      sessionStorage.setItem(SAVED, JSON.stringify(state));
    } catch {
      // Saving is a convenience. The app still works when storage is full or blocked.
    }
    if (lastStep.current !== null && lastStep.current !== state.step) heading.current?.focus();
    lastStep.current = state.step;
  }, [state]);

  if (!state) return <main aria-busy="true" />;
  const update = (change: Partial<State>) => setState((old) => ({ ...old!, ...change }));
  const canOpen = [true, !!state.review, !!state.review && (state.questions.length > 0 || state.step >= 2), state.locked, !!state.review];
  const { title, Screen } = STEPS[state.step];

  return (
    <main>
      <header className="row">
        <h1>BriefReady</h1>
        {state.review && (
          <button type="button" className="link" onClick={() => confirm("Clear everything and start again?") && setState(START)}>
            Start again
          </button>
        )}
      </header>
      <nav aria-label="Steps">
        <ol>
          {STEPS.map(({ name }, i) => (
            <li key={name}>
              <button type="button" disabled={!canOpen[i]} aria-current={i === state.step ? "step" : undefined} onClick={() => update({ step: i })}>
                <span>{i + 1}</span> {name}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <h2 ref={heading} tabIndex={-1}>
        {title}
      </h2>
      <Screen state={state} update={update} />
    </main>
  );
}
