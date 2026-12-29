import { STAGES } from "./project";
import { Icon } from "./ui";

/** The road between each pair of pins. It turns back at the edges, and loops once before the brief. */
const ROADS = [
  "M18 58C34 66 54 50 76 58C99 64 99 122 82 122L72 122",
  "M72 122C56 130 40 114 24 122C1 128 1 186 16 186L26 186",
  "M26 186C36 186 50 190 48 210C46 230 32 230 32 211C32 194 54 184 78 186C99 189 99 250 84 250L74 250",
];

/** A small map of the project, read from top to bottom: a pin for every stage, joined by a winding road. The road is dotted ahead and solid once travelled. */
export function Roadmap({ stage, finished }: { stage: number; finished: boolean }) {
  return (
    <div className="map">
      <svg className="doodle hills" viewBox="0 0 48 28" aria-hidden="true">
        <path d="M2 26L16 6l9 13 6-8 15 15M12 12l4 3 4-3" />
      </svg>
      <svg className="doodle cloud" viewBox="0 0 48 28" aria-hidden="true">
        <path d="M12 24a7 7 0 0 1 0-14 11 11 0 0 1 21-2 8 8 0 0 1 3 16z" />
      </svg>
      <svg className="doodle trees" viewBox="0 0 48 32" aria-hidden="true">
        <path d="M12 30v-6M4 24L12 6l8 18zM33 30v-5M26 25l7-15 7 15z" />
      </svg>
      {/* Stretched to the card, so x is a percentage and y is in pixels. */}
      <svg className="road" viewBox="0 0 100 264" preserveAspectRatio="none" aria-hidden="true">
        {ROADS.map((d, i) => (
          <path key={d} className={finished || stage > i + 1 ? "travelled" : ""} d={d} />
        ))}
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
