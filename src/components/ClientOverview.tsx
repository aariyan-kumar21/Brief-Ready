import { clientWords, waitsFor } from "@/lib/understanding";
import { Clock, Curious, Paper, Person } from "./Drawings";
import type { Project } from "./project";

type Next = { stage: 0 | 1 | 2; title: string; text: string; button?: string; waiting?: boolean };

/** What the client should do now, or who they are waiting for. */
function nextStep(p: Project): Next {
  const { brief, items } = p;
  if (!items) return { stage: 0, title: "Your request was sent", text: "Your freelancer is writing down what they understood. You will check it here." };
  if (!p.reviewed) return { stage: 1, title: "Check what your freelancer understood", text: "Say what is right, and explain anything that is not.", button: "Start checking" };
  if (p.revision) return { stage: 1, title: "You are changing your answers", text: "Send them when you are done.", button: "Continue" };
  if (brief?.status === "confirmed") return { stage: 2, title: "You confirmed the brief", text: "Your freelancer can start the project now.", button: "Open your brief" };
  if (brief?.status === "sent") return { stage: 2, title: "Your brief is ready", text: "Read it, then confirm it or ask for changes.", button: "Read your brief" };
  if (items.some((i) => waitsFor(i) === "client")) return { stage: 1, title: "Your freelancer suggested a change", text: "Say if you agree with it.", button: "Answer it" };
  if (items.some((i) => waitsFor(i) === "freelancer")) return { stage: 1, title: "Your changes were sent", text: "Your freelancer will accept them or suggest something else.", waiting: true };
  if (brief?.version) return { stage: 2, title: "Your brief is being updated", text: "You will see the new version here." };
  return { stage: 1, title: "Your answers were sent", text: "Your freelancer is preparing the brief.", button: "See your answers", waiting: true };
}

const LOOKS = [
  { color: "clients-box", Drawing: Person },
  { color: "understood-box", Drawing: Curious },
  { color: "brief-box", Drawing: Paper },
];

/** The top of the client side: what happens next, what is answered and how long the work takes. */
export function ClientOverview({ project, onGo }: { project: Project; onGo: (stage: number) => void }) {
  const next = nextStep(project);
  const { color, Drawing } = LOOKS[next.waiting ? 0 : next.stage];
  const asked = (project.revision ?? project.items ?? []).filter((i) => i.from === "freelancer");
  const answered = asked.filter((i) => (i.text ? i.verdict : clientWords({ ...i, settled: i.thread.length }))).length;
  return (
    <div className={`stats client-stats ${asked.length ? "" : "one"}`}>
      <section className={`block ${color}`} role="status">
        <div>
          <h2>{next.title}</h2>
          <p>{next.text}</p>
        </div>
        <Drawing />
        {next.button && (
          <button type="button" className="main" onClick={() => onGo(next.stage)}>
            {next.button}
          </button>
        )}
      </section>
      {asked.length > 0 && (
        <>
          <section className="block answers-box">
            <h2>Your answers</h2>
            <dl>
              <div>
                <dd>
                  {answered} of {asked.length}
                </dd>
                <dt>Answered</dt>
              </div>
            </dl>
            <progress max={asked.length} value={answered} aria-label="Points and questions you answered" />
          </section>
          <section className="block time-box">
            <h2>Time to build</h2>
            <Clock />
            <dl>
              <div>
                <dd>{project.estimate.trim() || "Not set yet"}</dd>
                <dt>Your freelancer&apos;s estimate</dt>
              </div>
            </dl>
          </section>
        </>
      )}
    </div>
  );
}
