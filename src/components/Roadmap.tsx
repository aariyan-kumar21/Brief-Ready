import { STAGES } from "./project";
import { Icon } from "./ui";

/** A small map of the project: a pin for every stage, joined by a winding road. The road is dotted ahead and solid once travelled. */
export function Roadmap({ stage, finished }: { stage: number; finished: boolean }) {
  return (
    <div className="map">
      {/* Stretched to the card, so x is a percentage and the pins sit at 12.5, 37.5, 62.5 and 87.5. */}
      <svg viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">
        {STAGES.slice(1).map((name, i) => {
          const x = 12.5 + i * 25;
          const [from, to] = i % 2 ? [116, 68] : [68, 116];
          return <path key={name} className={finished || stage > i + 1 ? "travelled" : ""} d={`M${x} ${from}C${x + 14} ${from} ${x + 11} ${to} ${x + 25} ${to}`} />;
        })}
      </svg>
      <ol aria-label="Stages">
        {STAGES.map((name, i) => {
          const state = finished || i + 1 < stage ? "done" : i + 1 === stage ? "here" : "";
          return (
            <li key={name} className={state} aria-current={state === "here" ? "step" : undefined}>
              <span className="pin" aria-hidden="true">
                <svg viewBox="0 0 34 44">
                  <path d="M17 42C12 33 2 27 2 16a15 15 0 0 1 30 0c0 11-10 17-15 26z" />
                </svg>
                <b>{state === "done" ? <Icon name="check" /> : i + 1}</b>
              </span>
              <span className="place">
                {name}
                {state === "done" && <span className="sr-only"> done</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
