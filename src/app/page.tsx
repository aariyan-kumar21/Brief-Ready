"use client";

import { useEffect, useState } from "react";
import { Chat, type Status } from "@/components/Chat";
import { Dashboard, initials } from "@/components/Dashboard";
import { Landing, type Way } from "@/components/Landing";
import { CLIENT_STAGES, clientDone, newProject, OTHER, type Project } from "@/components/project";
import { sampleProject } from "@/components/sample";
import { Tour } from "@/components/Tour";
import { Icon } from "@/components/ui";
import type { Role } from "@/lib/types";

const SAVED = "briefready-clients-v1";
/** Set once the sample was added, so a deleted sample never comes back. */
const SAMPLED = "briefready-sample-v1";
/** In the address while the app is open, so a refresh stays there and the Back button returns to the landing page. */
const APP = "#app";
const IDLE: Status = { busy: false, error: "" };
const ROLES: { role: Role; name: string }[] = [
  { role: "client", name: "Client" },
  { role: "freelancer", name: "Freelancer" },
];

function load(): Project[] {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED) ?? "[]");
    const projects: Project[] = Array.isArray(saved) ? saved.map((p) => ({ ...newProject("Client"), ...p })) : [];
    if (localStorage.getItem(SAMPLED)) return projects;
    const sample = sampleProject();
    const all = projects.some((p) => p.name === sample.name) ? projects : [...projects, sample];
    try {
      localStorage.setItem(SAVED, JSON.stringify(all));
      localStorage.setItem(SAMPLED, "yes");
      return all;
    } catch {
      return projects; // Storage is full: keep the person's own clients.
    }
  } catch {
    return [];
  }
}

export default function Home() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [openId, setOpenId] = useState("");
  const [role, setRole] = useState<Role>("freelancer");
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [toast, setToast] = useState<{ id: string; to: Role; news: string } | null>(null);
  const [unsaved, setUnsaved] = useState(false);
  const [search, setSearch] = useState("");
  /** "leaving": the app is open underneath the landing page while that page lifts away. */
  const [view, setView] = useState<"landing" | "leaving" | "app">("landing");
  /** The client the guide is about. */
  const [tour, setTour] = useState("");

  // shortcut: both sides share this browser, move projects to a database when the client gets their own link.
  useEffect(() => {
    setProjects(load());
    const show = () => setView(location.hash === APP ? "app" : "landing");
    show();
    addEventListener("popstate", show);
    return () => removeEventListener("popstate", show);
  }, []);
  useEffect(() => {
    if (!projects) return;
    try {
      localStorage.setItem(SAVED, JSON.stringify(projects));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  }, [projects]);

  const open = projects?.find((p) => p.id === openId);
  const change = (id: string, edit: (p: Project) => Partial<Project>) => setProjects((all) => all!.map((p) => (p.id === id ? { ...p, ...edit(p) } : p)));

  // News counts as read once the right side has the project open.
  const news = open?.alerts[role];
  useEffect(() => {
    if (news) change(openId, (p) => ({ alerts: { ...p.alerts, [role]: undefined } }));
  }, [news, openId, role]);

  if (!projects) return <main aria-busy="true" />;

  const add = (as: Role) => {
    let n = 1;
    while (projects.some((p) => p.name === `Client ${n}`)) n++;
    const project = newProject(`Client ${n}`);
    setProjects([project, ...projects]);
    setOpenId(project.id);
    setRole(as);
  };
  const go = (to: Role, id = openId) => {
    setToast(null);
    // The client side always belongs to one client.
    const target = projects.find((p) => p.id === id) ?? (to === "client" ? (projects.find((p) => p.alerts.client) ?? projects[0]) : undefined);
    if (to === "client" && !target) return add("client");
    setOpenId(target?.id ?? "");
    setRole(to);
  };
  const remove = (project: Project) => {
    if (!confirm(`Delete ${project.name} and everything in this chat? This cannot be undone.`)) return;
    setProjects((all) => all!.filter((p) => p.id !== project.id));
    setToast(null);
    setOpenId("");
  };
  const enter = (way: Way) => {
    const name = sampleProject().name;
    let sample = projects.find((p) => p.name === name);
    if (way === "guide" && !sample) {
      sample = sampleProject();
      setProjects([...projects, sample]);
    }
    setTour(way === "guide" ? sample!.id : "");
    if (way === "new") add("freelancer");
    else if (way === "client") go("client", sample?.id);
    else {
      setToast(null);
      setRole("freelancer");
      setOpenId(way === "dashboard" ? "" : ((sample ?? projects[0])?.id ?? ""));
    }
    history.pushState(null, "", APP);
    setView("leaving");
  };
  const home = () => {
    history.pushState(null, "", location.pathname);
    setView("landing");
  };
  const done = open ? clientDone(open) : 0;
  const waiting = (as: Role) => projects.filter((p) => p.alerts[as]).length;

  const app = view !== "landing" && (
    <main className={`frame ${open ? "chatting" : ""}`}>
      <aside className={`sidebar ${role === "client" ? "slim" : ""}`}>
        <button type="button" className="brand" aria-label="BriefReady, back to the start page" onClick={home}>
          <img src="/logo.png" alt="" width={46} height={28} /> BriefReady
        </button>
        {role === "freelancer" ? (
          <nav aria-label="Main">
            <button type="button" className="item" aria-current={!open ? "page" : undefined} onClick={() => setOpenId("")}>
              <Icon name="grid" /> Dashboard
            </button>
            <ul aria-label="Clients">
              {projects.map((p, i) => (
                <li key={p.id}>
                  <button type="button" className="item" aria-current={p.id === openId ? "page" : undefined} onClick={() => setOpenId(p.id)}>
                    <span className={`avatar c${(projects.length - i) % 4}`} aria-hidden="true">
                      {initials(p.name)}
                    </span>
                    <span className="who">{p.name}</span>
                    {p.alerts.freelancer && <span className="dot">New</span>}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="item" onClick={() => add("freelancer")}>
              <Icon name="plus" /> Add client
            </button>
          </nav>
        ) : (
          <nav aria-label="Your project">
            <h2>Projects</h2>
            <ul>
              {projects.map((p, i) => (
                <li key={p.id}>
                  <button type="button" className={`avatar c${(projects.length - i) % 4}`} title={p.name} aria-label={p.name} aria-current={p.id === openId ? "page" : undefined} onClick={() => go("client", p.id)}>
                    {initials(p.name)}
                    {p.alerts.client && (
                      <span className="dot">
                        <span className="sr-only">New</span>
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
            <h2>Stages</h2>
            <ol className="stages">
              {CLIENT_STAGES.map((name, i) => (
                <li key={name} title={name} className={i < done ? "done" : ""} aria-current={i === done ? "step" : undefined}>
                  <span aria-hidden="true">{i < done ? "✓" : i + 1}</span>
                  <span className="sr-only">
                    {name}
                    {i < done && ", finished"}
                  </span>
                </li>
              ))}
            </ol>
          </nav>
        )}
        {role === "freelancer" && (
          <p className="profile">
            <span aria-hidden="true">F</span>
            Freelancer
          </p>
        )}
        {/* shortcut: takes the place of Logout until there are real accounts. */}
        <button type="button" className="leave" title={`Switch to ${OTHER[role]}`} onClick={() => go(OTHER[role])}>
          <Icon name="leave" /> <span>Switch to {OTHER[role]}</span>
        </button>
      </aside>

      <div className="panel">
        <header>
          {role === "client" && open && <h1>Your project</h1>}
          {role === "freelancer" && (
            <label className="search">
              <Icon name="search" />
              <input
                type="search"
                aria-label="Search clients and requests"
                placeholder="Search clients, requests, features..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  // Results show on the dashboard.
                  setOpenId("");
                }}
              />
            </label>
          )}
          <div className="switch" role="group" aria-label="Choose a side">
            {ROLES.map(({ role: r, name }) => (
              <button key={r} type="button" aria-pressed={role === r} onClick={() => go(r)}>
                {name}
                {role !== r && waiting(r) > 0 && (
                  <span className="dot">
                    {waiting(r)}
                    <span className="sr-only"> new</span>
                  </span>
                )}
              </button>
            ))}
          </div>
        </header>
        {unsaved && (
          <p className="note error" role="alert">
            This browser is not saving your work. Copy anything important.
          </p>
        )}
        {open && role === "freelancer" && (
          <div className="title">
            <button type="button" className="icon phone-only" aria-label="Back to clients" onClick={() => setOpenId("")}>
              <Icon name="back" />
            </button>
            <input
              className="name"
              aria-label="Client name"
              maxLength={60}
              value={open.name}
              onChange={(e) => change(open.id, () => ({ name: e.target.value }))}
              onBlur={() => !open.name.trim() && change(open.id, () => ({ name: "Unnamed client" }))}
            />
            <button type="button" className="icon" aria-label={`Delete ${open.name}`} onClick={() => remove(open)}>
              <Icon name="bin" />
            </button>
          </div>
        )}

        {open ? (
          <Chat
            key={open.id}
            project={open}
            role={role}
            status={statuses[open.id] ?? IDLE}
            setStatus={(status) => setStatuses((all) => ({ ...all, [open.id]: status }))}
            update={(edit) => change(open.id, () => edit)}
            tell={(to, text) => {
              change(open.id, (p) => ({ alerts: { ...p.alerts, [to]: text } }));
              setToast({ id: open.id, to, news: text });
            }}
            switchTo={go}
          />
        ) : (
          <Dashboard projects={projects} search={search} onOpen={setOpenId} onAdd={() => add("freelancer")} />
        )}
      </div>

      <div className="toast" role="status">
        {toast && (
          <div>
            <p>
              <strong>{toast.to === "client" ? "Sent to the client" : "Sent to the freelancer"}</strong>
              {toast.news}
            </p>
            <button type="button" className="main" onClick={() => go(toast.to, toast.id)}>
              Switch to {toast.to}
            </button>
            <button type="button" className="icon" aria-label="Dismiss" onClick={() => setToast(null)}>
              <Icon name="close" />
            </button>
          </div>
        )}
      </div>
      {tour && open?.id === tour && role === "freelancer" && <Tour onClose={() => setTour("")} />}
    </main>
  );
  return (
    <>
      {app}
      {view !== "app" && <Landing onEnter={enter} onDone={() => setView("app")} />}
    </>
  );
}
