"use client";

import { useEffect, useState } from "react";

const STEPS = [
  ["This is what your client asked for", "Green is clear, yellow can mean several things, and red was never said."],
  ["This is what you understood", "You write it down in simple points, add questions for what is missing, and send it to your client."],
  ["This is what they really wanted", "Wrong guesses sit next to your client's own words, with the extra hours they add."],
  ["Now finish the brief yourself", "Press Confirm the details, then Create the final brief. After sending it, switch to Client at the top to confirm it."],
];

/** "Guide me": one short card for each stage of the Test Client. */
export function Tour({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const last = step === STEPS.length - 1;

  // Runs after the chat has made its own first jump.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const box = document.querySelector(".chat .scroll");
      const tab = document.querySelectorAll<HTMLButtonElement>(".tabs button")[step];
      if (tab?.disabled) box?.scrollTo({ top: box.scrollHeight });
      else tab?.click();
    });
    return () => cancelAnimationFrame(frame);
  }, [step]);

  return (
    <section className="tour" aria-label="Guide">
      <div className="row">
        <strong>
          Guide, {step + 1} of {STEPS.length}
        </strong>
        <button type="button" className="link" onClick={onClose}>
          Close
        </button>
      </div>
      <div aria-live="polite">
        <h2>{STEPS[step][0]}</h2>
        <p>{STEPS[step][1]}</p>
      </div>
      <div className="row">
        <span className="steps" aria-hidden="true">
          {STEPS.map(([name], i) => (
            <i key={name} className={i <= step ? "past" : ""} />
          ))}
        </span>
        <button type="button" className="main" onClick={() => (last ? onClose() : setStep(step + 1))}>
          {last ? "Got it" : "Next stage"}
        </button>
      </div>
    </section>
  );
}
