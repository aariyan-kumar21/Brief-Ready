"use client";

import { useEffect, useState } from "react";
import { Chat, type Status } from "@/components/Chat";
import { newProject, OTHER, progress, type Project } from "@/components/project";
import { Icon } from "@/components/ui";
import type { Role } from "@/lib/types";
import { score } from "@/lib/understanding";

const SAVED = "briefready-clients-v1";
const IDLE: Status = { busy: false, error: "" };
const ROLES: { role: Role; name: string }[] = [
  { role: "client", name: "Client" },
  { role: "freelancer", name: "Freelancer" },
];
const STAGES = ["Your request", "What they understood", "Your review", "Brief prepared"];

function load(): Project[] {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED) ?? "[]");
    return Array.isArray(saved) ? saved.map((p) => ({ ...newProject("Client"), ...p })) : [];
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

  // shortcut: both sides share this browser, move projects to a database when the client gets their own link.
  useEffect(() => setProjects(load()), []);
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
  const initials = (name: string) => (name.match(/\b[\p{L}\p{N}]/gu) ?? ["?"]).slice(0, 2).join("").toUpperCase();
  const find = search.trim().toLowerCase();
  const found = projects.filter((p) => [p.name, ...p.messages, ...(p.items ?? []).map((i) => i.text)].some((text) => text.toLowerCase().includes(find)));
  const waiting = (as: Role) => projects.filter((p) => p.alerts[as]).length;

  return (
    <main className={`frame ${open ? "chatting" : ""}`}>
      <aside className="sidebar">
        <p className="brand">
          <Icon name="plane" /> BriefReady
        </p>
        {role === "freelancer" ? (
          <nav aria-label="Main">
            <button type="button" className="item" aria-current={!open ? "page" : undefined} onClick={() => setOpenId("")}>
              <Icon name="grid" /> Dashboard
            </button>
            <button type="button" className="item" onClick={() => add("freelancer")}>
              <Icon name="plus" /> Add client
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
          </nav>
        ) : (
          <nav aria-label="Your project">
            <label>
              You are viewing as
              <select value={openId} onChange={(e) => {
                  go("client", e.target.value);
                  e.target.blur();
                }}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <ol className="stages">
              {STAGES.map((name, i) => (
                <li key={name} className={i < (open ? progress(open).done : 0) ? "done" : ""}>
                  <span aria-hidden="true">{i < (open ? progress(open).done : 0) ? "✓" : i + 1}</span>
                  {name}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <p className="profile">
          <span aria-hidden="true">{role === "freelancer" ? "F" : initials(open?.name ?? "")}</span>
          {role === "freelancer" ? "Freelancer" : open?.name}
        </p>
        {/* shortcut: takes the place of Logout until there are real accounts. */}
        <button type="button" className="leave" onClick={() => go(OTHER[role])}>
          <Icon name="leave" /> Switch to {OTHER[role]}
        </button>
      </aside>

      <div className="panel">
        <header>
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
        <div className="title">
          {open && role === "freelancer" && (
            <button type="button" className="icon phone-only" aria-label="Back to clients" onClick={() => setOpenId("")}>
              <Icon name="back" />
            </button>
          )}
          {open && role === "freelancer" ? (
            <>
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
            </>
          ) : (
            <h1>{open ? "Your project" : "Dashboard"}</h1>
          )}
        </div>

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
          <div className="overview">
            {projects.length ? (
              <ul>
                {found.map((p) => {
                  const { done, next } = progress(p);
                  const total = p.reviewed && p.items ? score(p.items) : null;
                  return (
                    <li key={p.id} className="block">
                      <div className="row">
                        <span className="tag dark">{p.alerts.freelancer ? "New" : next}</span>
                        {total && <span>{total.hours} hours saved</span>}
                      </div>
                      <h2>{p.name}</h2>
                      <p>{p.messages[0] ?? "No request yet"}</p>
                      <div className="row">
                        <span>Progress</span>
                        <span>{done} of 4 stages</span>
                      </div>
                      <progress max={4} value={done} aria-label={`${done} of 4 stages`} />
                      <div className="row">
                        <span>{total ? `${total.right} of ${total.total} right` : ""}</span>
                        <button type="button" className="main" aria-label={`Open ${p.name}`} onClick={() => setOpenId(p.id)}>
                          Open
                        </button>
                      </div>
                    </li>
                  );
                })}
                {!found.length && <li role="status">Nothing matches &quot;{search.trim()}&quot;.</li>}
              </ul>
            ) : (
              <div className="welcome">
                <h2>Know what to build before you build it</h2>
                <p>Add a client, read their request, and check what you understood before any work starts.</p>
                <button type="button" className="main" onClick={() => add("freelancer")}>
                  <Icon name="plus" /> Add your first client
                </button>
              </div>
            )}
          </div>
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
    </main>
  );
}
