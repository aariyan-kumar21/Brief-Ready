"use client";

import { useEffect, useState } from "react";
import { Chat } from "@/components/Chat";
import { briefFor, newClient, questionsFor, stage, type Client } from "@/components/client";
import { Icon } from "@/components/ui";
import { summarise } from "@/lib/compare";

const SAVED = "briefready-clients-v1";
const IDLE = { busy: false, error: "" };

function load(): Client[] {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED) ?? "[]");
    return Array.isArray(saved) ? saved.map((c) => ({ ...newClient("Client"), ...c })) : [];
  } catch {
    return [];
  }
}

export default function Home() {
  const [clients, setClients] = useState<Client[] | null>(null);
  const [openId, setOpenId] = useState("");
  const [statuses, setStatuses] = useState<Record<string, typeof IDLE>>({});
  const [unsaved, setUnsaved] = useState(false);

  // shortcut: clients live in this browser only, move them to a database when freelancers need several devices.
  useEffect(() => setClients(load()), []);
  useEffect(() => {
    if (!clients) return;
    try {
      localStorage.setItem(SAVED, JSON.stringify(clients));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  }, [clients]);

  if (!clients) return <main aria-busy="true" />;
  const open = clients.find((c) => c.id === openId);

  const add = () => {
    let n = 1;
    while (clients.some((c) => c.name === `Client ${n}`)) n++;
    const client = newClient(`Client ${n}`);
    setClients([client, ...clients]);
    setOpenId(client.id);
  };
  const remove = (client: Client) => {
    if (!confirm(`Delete ${client.name} and everything in this chat? This cannot be undone.`)) return;
    setClients((all) => all!.filter((c) => c.id !== client.id));
    setOpenId("");
  };

  return (
    <main className={`app ${open ? "chatting" : ""}`}>
      <nav className="sidebar" aria-label="Clients">
        <p className="brand">BriefReady</p>
        <button type="button" className="new" onClick={add}>
          <Icon name="plus" /> New client
        </button>
        <button type="button" className="item" aria-current={!open ? "page" : undefined} onClick={() => setOpenId("")}>
          <Icon name="home" /> Overview
        </button>
        <h2>Clients</h2>
        <ul>
          {clients.map((c) => (
            <li key={c.id}>
              <button type="button" className="item client" aria-current={c.id === openId ? "page" : undefined} onClick={() => setOpenId(c.id)}>
                <span>{c.name}</span>
                <span className="muted">{statuses[c.id]?.busy ? "Reading…" : stage(c)}</span>
              </button>
            </li>
          ))}
        </ul>
        {!clients.length && <p className="muted">Your clients will appear here.</p>}
        <p className="muted foot">{unsaved ? "This browser is not saving your work. Copy anything important." : "Saved in this browser only."}</p>
      </nav>

      {open ? (
        <Chat
          key={open.id}
          client={open}
          status={statuses[open.id] ?? IDLE}
          setStatus={(status) => setStatuses((all) => ({ ...all, [open.id]: status }))}
          update={(change) => setClients((all) => all!.map((c) => (c.id === open.id ? { ...c, ...change } : c)))}
          remove={() => remove(open)}
          back={() => setOpenId("")}
        />
      ) : (
        <section className="overview" aria-label="Overview">
          <h1>{clients.length ? "Your clients" : "Know what to build before you build it"}</h1>
          {clients.length ? (
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Next step</th>
                  <th>Settled</th>
                  <th>Rework at risk</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => {
                  const lines = briefFor(c);
                  const settled = lines.filter((l) => l.label === "confirmed" || l.label === "answered").length;
                  return (
                    <tr key={c.id}>
                      <td>
                        <button type="button" className="link" onClick={() => setOpenId(c.id)}>
                          {c.name}
                        </button>
                      </td>
                      <td>{stage(c)}</td>
                      <td>{lines.length ? `${settled} of ${lines.length}` : "None yet"}</td>
                      <td>{c.answers.length ? `${summarise(questionsFor(c), c.guesses, c.answers).hours} h` : "Not compared"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <>
              <p>Add a client, paste their request, and see what is clear, what is not, and which of your guesses were wrong.</p>
              <button type="button" className="primary" onClick={add}>
                <Icon name="plus" /> Add your first client
              </button>
            </>
          )}
        </section>
      )}
    </main>
  );
}
