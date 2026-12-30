"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Client, Curious, Freelancer, Handoff, Person } from "./Drawings";
import { StageMap } from "./StageMap";
import { Icon } from "./ui";
import "./landing.css";

export type Way = "dashboard" | "freelancer" | "client" | "new" | "guide";
/** `onEnter` puts the app underneath the green page. `onDone` runs when that page is gone. */
type Props = { onEnter: (way: Way) => void; onDone: () => void };

const PILLARS = [
  { name: "Capture requests", text: "Turn a messy client message into a clear list of what was asked.", Figure: Person },
  { name: "Check alignment", text: "Go through every point with your client before you build.", Figure: Curious },
  { name: "Finalize and hand off", text: "One final brief that both sides confirm, ready for work.", Figure: Handoff },
];
const EASE = "cubic-bezier(0.7, 0, 0.2, 1)";
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const Wave = () => (
  <svg className="line" width="124" height="14" viewBox="0 0 124 14" aria-hidden="true">
    <path d="M2 7q10-10 20 0t20 0 20 0 20 0 20 0 20 0" />
  </svg>
);

export function Landing({ onEnter, onDone }: Props) {
  const page = useRef<HTMLElement>(null);
  const finale = useRef<HTMLDivElement>(null);
  const ending = useRef<HTMLDivElement>(null);
  const left = useRef(false);
  /** "open": the green page covers the screen. "over": the app is ready underneath it. */
  const [cover, setCover] = useState<"" | "open" | "over">("");

  /** The green page fills the screen, then lifts and shows the app. From a button, it grows out of that button. */
  const leave = async (way: Way, from?: HTMLElement) => {
    if (left.current) return;
    left.current = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onEnter(way);
      return onDone();
    }
    const box = ending.current!;
    const r = from?.getBoundingClientRect();
    box.style.setProperty("--p", "1");
    flushSync(() => setCover("open"));
    if (r) {
      const start = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 12px)`;
      await box.animate([{ clipPath: start }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }], { duration: 520, easing: EASE }).finished;
    }
    onEnter(way);
    setCover("over");
    await wait(750);
    await box.animate([{ transform: "none" }, { transform: "translateY(-105%)" }], { duration: 700, easing: EASE, fill: "forwards" }).finished;
    onDone();
  };
  const latest = useRef(leave);
  latest.current = leave;

  useEffect(() => {
    // Start at the top, or a refresh near the end would leave the page at once.
    history.scrollRestoration = "manual";
    scrollTo({ top: 0, behavior: "instant" });

    const follow = () => {
      if (left.current) return;
      const box = ending.current!;
      const { top, height } = finale.current!.getBoundingClientRect();
      const part = Math.max(0, -top / (height - box.offsetHeight));
      box.style.setProperty("--p", matchMedia("(prefers-reduced-motion: reduce)").matches ? "0" : String(Math.min(1, part / 0.9)));
      box.toggleAttribute("data-growing", part > 0.15);
      if (part > 0.97) latest.current("dashboard");
    };
    addEventListener("scroll", follow, { passive: true });

    const seen = new IntersectionObserver(
      (all) => all.forEach((e) => e.isIntersecting && e.target.setAttribute("data-seen", "")),
      { threshold: 0.25 },
    );
    page.current!.querySelectorAll("[data-show]").forEach((e) => seen.observe(e));
    return () => {
      removeEventListener("scroll", follow);
      seen.disconnect();
    };
  }, []);

  const to = (way: Way) => (e: React.MouseEvent<HTMLElement>) => leave(way, e.currentTarget);

  return (
    <main ref={page} className={`landing ${cover}`} inert={!!cover}>
      <header className="top">
        <nav className="topbar" aria-label="Main">
          <span className="mark">
            <img src="/logo.png" alt="" width={46} height={28} /> BriefReady
          </span>
          <button type="button" onClick={to("dashboard")}>
            Dashboard
          </button>
          <button type="button" onClick={to("freelancer")}>
            Freelancer
          </button>
          <button type="button" onClick={to("client")}>
            Client
          </button>
        </nav>
        <button type="button" className="main" onClick={to("dashboard")}>
          Get started
        </button>
      </header>

      <section className="hero">
        <div>
          <h1>
            Turn <mark>messy requests</mark> <br />
            into <mark>clear briefs</mark>
          </h1>
          <p>Check what your client really wants, and find wrong guesses before you build.</p>
          <div className="calls">
            <button type="button" className="main" onClick={to("dashboard")}>
              Start free
            </button>
            <button type="button" onClick={to("guide")}>
              Guide me
            </button>
          </div>
        </div>
        <div className="collage" aria-hidden="true">
          <div className="sides">
            <span>Client</span>
            <span>Freelancer</span>
          </div>
          <div className="block clients-box">
            <strong>Clients</strong>
            <Person />
            <p>
              <b>1</b>Requested
            </p>
            <p>
              <b>0</b>Briefed
            </p>
            <p>
              <b>0</b>Finalized
            </p>
          </div>
          <div className="block understood-box">
            <strong>What you understood</strong>
            <Curious />
            <p>
              <b>7 of 10</b>Right
            </p>
            <p>
              <b>2</b>Different
            </p>
            <i />
          </div>
          <span className="chip right">
            <Icon name="check" /> That&apos;s right
          </span>
          <span className="chip ask">Stage 2: Is this what you want?</span>
          <svg className="line loop" viewBox="0 0 66 54">
            <path d="M4 50C6 26 24 14 34 20s2 20-6 16S34 6 62 6" />
          </svg>
          <svg className="line stars" viewBox="0 0 50 70">
            <path d="M30 4q3 16 16 18-13 3-16 18-3-15-16-18 13-2 16-18zM11 46q2 9 9 10-7 2-9 10-2-8-9-10 7-1 9-10z" />
          </svg>
        </div>
      </section>
      <a className="more" href="#stages">
        See how it works
        <svg className="line" width="22" height="16" viewBox="0 0 22 16" aria-hidden="true">
          <path d="M3 3l8 9 8-9" />
        </svg>
      </a>

      <section className="stages-part" id="stages" aria-labelledby="stages-title">
        <div className="heading">
          <Wave />
          <h2 id="stages-title">4 Simple Stages</h2>
          <Wave />
        </div>
        <StageMap />
        <ul className="pillars" data-show>
          {PILLARS.map(({ name, text, Figure }) => (
            <li key={name} className="block">
              <h3>{name}</h3>
              <p>{text}</p>
              <Figure />
            </li>
          ))}
        </ul>
      </section>

      {/* Taller than the screen: the extra scrolling grows the green card until it is the whole page. */}
      <div className="finale" ref={finale}>
        <div className="ending" ref={ending}>
          <footer>
            <strong>
              <img src="/logo.png" alt="" width={46} height={28} /> BriefReady
            </strong>
            <span>© 2026 BriefReady, built by Black Order</span>
            <nav aria-label="Footer">
              <a href="#stages">How it works</a>
              <button type="button" className="link" onClick={to("dashboard")}>
                Dashboard
              </button>
              <button type="button" className="link" onClick={to("freelancer")}>
                Freelancer
              </button>
              <button type="button" className="link" onClick={to("client")}>
                Client
              </button>
            </nav>
          </footer>
          <section className="same-page" aria-labelledby="same-page-title">
            <p className="says client">Make it modern. You know, something that pops!</p>
            <p className="says freelancer">Umm... modern how?</p>
            <svg className="line tangle" viewBox="0 0 576 110" aria-hidden="true">
              <path d="M4 62c50-30 90 24 130 6 40-20 60-60 92-50 44 14-10 76-40 66-32-12 30-80 80-72 50 10 40 84-4 82-44-4-6-70 46-76 54-4 60 64 20 72-40 6-30-52 22-60 46-6 60 40 100 36 40-4 60-32 118-16" />
            </svg>
            <div className="person client">
              <Client />
              <Client agreed />
            </div>
            <div className="person freelancer">
              <Freelancer />
              <Freelancer agreed />
            </div>
            <div className="ready">
              <h2 id="same-page-title">Ready to get on the same page?</h2>
              <p>Stop guessing what your clients want.</p>
              <button type="button" className="dark" onClick={to("new")}>
                Create your first brief
              </button>
            </div>
            <p className="together" aria-hidden="true">
              On the same page.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
