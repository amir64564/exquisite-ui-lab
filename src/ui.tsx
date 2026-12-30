import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  Home,
  Pause,
  Play,
  Plus,
  Settings2,
  Ticket,
  User,
  X,
} from "lucide-react";
import { DISCORD_INVITE, EXQUISITE_ROLES, HARTO_COLLECTIONS, type Raffle, type ViewId } from "./data";
import { useLab } from "./store";

type Tile = { src: string; name: string; url: string; pixel?: boolean };

function rowTiles(k: number): Tile[] {
  const row: Tile[] = [];
  for (let j = 0; j < HARTO_COLLECTIONS.length; j++) {
    const c = HARTO_COLLECTIONS[(j + k) % HARTO_COLLECTIONS.length];
    const a = (k % 3) + 1;
    const b = a + 3;
    row.push({ src: `/collections/${c.slug}-${a}.webp`, name: c.name, url: c.url, pixel: c.pixel });
    row.push({ src: `/collections/${c.slug}-${b}.webp`, name: c.name, url: c.url, pixel: c.pixel });
  }
  return row;
}

const ROWS = [0, 1, 2, 3].map((k) => ({
  tiles: rowTiles(k),
  reverse: k % 2 === 1,
  duration: [64, 78, 70, 86][k],
}));

export function Marquee() {
  const [paused, setPaused] = useState(false);
  return (
    <section className="marquee-wrap" aria-label="HARTO collections">
      <div className="marquee-toolbar">
        <button type="button" className="text-btn" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
          {paused ? "Play motion" : "Pause motion"}
        </button>
      </div>
      <div className={`marquee ${paused ? "is-paused" : ""}`}>
        {ROWS.map((row, index) => (
          <div key={index} className="marquee-row">
            <div
              className={`marquee-track ${row.reverse ? "reverse" : ""}`}
              style={{ animationDuration: `${row.duration}s` }}
            >
              {[0, 1].map((copy) => (
                <div key={copy} className="marquee-group" aria-hidden={copy === 1 ? true : undefined}>
                  {row.tiles.map((t, i) => (
                    <a
                      key={`${copy}-${i}`}
                      href={t.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={copy === 1 ? -1 : undefined}
                      aria-label={`${t.name} collection, opens in a new tab`}
                      className="marquee-tile"
                    >
                      <img
                        src={t.src}
                        alt=""
                        width={104}
                        height={104}
                        loading={index === 0 ? "eager" : "lazy"}
                        decoding="async"
                        draggable={false}
                        className={t.pixel ? "pixel" : ""}
                      />
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function VersionSwitcher() {
  const { version, setVersion } = useLab();
  const items = [
    { id: "v1" as const, label: "V1", name: "Editorial" },
    { id: "v2" as const, label: "V2", name: "Glass" },
    { id: "v3" as const, label: "V3", name: "Atelier" },
  ];
  return (
    <nav className="switcher" aria-label="UI versions">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={version === item.id ? "on" : ""}
          aria-current={version === item.id ? "page" : undefined}
          onClick={() => setVersion(item.id)}
        >
          <span>{item.label}</span>
          <span className="switcher-name">{item.name}</span>
        </button>
      ))}
    </nav>
  );
}

export function RoleToggle() {
  const { staff, setStaff } = useLab();
  return (
    <div className="role-toggle" role="group" aria-label="Preview role">
      <button type="button" className={staff === "staff" ? "on" : ""} aria-pressed={staff === "staff"} onClick={() => setStaff("staff")}>
        Admin / CM
      </button>
      <button type="button" className={staff === "member" ? "on" : ""} aria-pressed={staff === "member"} onClick={() => setStaff("member")}>
        Member
      </button>
    </div>
  );
}

export function Avatar({ size = 48 }: { size?: number }) {
  const { pfp } = useLab();
  return (
    <span className="avatar" style={{ width: size, height: size }}>
      {pfp ? (
        <img src={pfp.src} alt={pfp.label} width={size} height={size} />
      ) : (
        <img src="/compas/compas-9955.svg" alt="Compas" width={size} height={size} />
      )}
    </span>
  );
}

export function ProfilePanel() {
  const { pfp, changePfp, pfpBusy, tickets } = useLab();
  return (
    <section className="panel profile-panel" aria-labelledby="profile-heading">
      <div className="profile-row">
        <Avatar size={72} />
        <div>
          <p className="kicker">Profile</p>
          <h2 id="profile-heading">{pfp ? pfp.label : "Compas"}</h2>
          {pfp ? (
            <a className="quiet-link" href={pfp.opensea} target="_blank" rel="noopener noreferrer">
              View on OpenSea
            </a>
          ) : (
            <p className="muted">Loading a Compas from the collection</p>
          )}
        </div>
      </div>
      <button type="button" className="btn" onClick={changePfp} disabled={pfpBusy}>
        {pfpBusy ? "Choosing" : "Change PFP"}
      </button>
      <p className="muted small">Your tickets on the default roles: <span className="num">{tickets.total}</span></p>
    </section>
  );
}

export function Eligibility() {
  const { held, toggleRole, tickets } = useLab();
  return (
    <section className="panel" aria-labelledby="elig-heading">
      <div className="panel-head">
        <div>
          <p className="kicker">Eligibility</p>
          <h2 id="elig-heading">1 + extras, stacked</h2>
        </div>
        <p className="ticket-total">
          <span className="num">{tickets.total}</span>
          <span> tickets</span>
        </p>
      </div>
      <p className="muted small">
        Required role gives 1 ticket. Bonus roles add on top.{" "}
        <a className="quiet-link" href={DISCORD_INVITE} target="_blank" rel="noopener noreferrer">
          EXQUISITE Discord
        </a>
      </p>
      <ul className="role-list">
        {EXQUISITE_ROLES.map((role) => {
          const on = held.has(role.id);
          return (
            <li key={role.id}>
              <button
                type="button"
                className={`role-row ${on ? "on" : ""}`}
                aria-pressed={on}
                onClick={() => toggleRole(role.id)}
              >
                <span className={`check ${on ? "on" : ""}`} aria-hidden="true">
                  {on ? <Check size={14} strokeWidth={1.75} /> : null}
                </span>
                <span className="role-name">@{role.name}</span>
                <span className="role-bonus num">{role.required ? "1x" : `+${role.bonus}`}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {!tickets.eligible ? <p className="warn">Nouvelle Vague is required to enter</p> : null}
    </section>
  );
}

function statusLabel(status: Raffle["status"]) {
  if (status === "LIVE") return "Live";
  if (status === "PAUSED") return "Paused";
  if (status === "UPCOMING") return "Upcoming";
  return "Ended";
}

export function RaffleCard({ raffle }: { raffle: Raffle }) {
  const { staff, openManage, version } = useLab();
  const spots = raffle.gtd + raffle.fcfs;
  const gtdShare = spots === 0 ? 0 : (raffle.gtd / spots) * 100;
  return (
    <article className="raffle-card">
      <img className="raffle-art" src={raffle.art} alt="" width={72} height={72} />
      <div className="raffle-body">
        <div className="raffle-meta">
          <span className={`status status-${raffle.status.toLowerCase()}`}>{statusLabel(raffle.status)}</span>
          <span className="muted">{raffle.ends}</span>
        </div>
        <h3>{raffle.title}</h3>
        <p className="muted">{raffle.partner}</p>
        <p className="prize">{raffle.prize}</p>
        {version === "v2" ? (
          <div className="split" aria-label={`${raffle.gtd} GTD and ${raffle.fcfs} FCFS`}>
            <div className="split-bar">
              <span className="gtd" style={{ width: `${gtdShare}%` }} />
              <span className="fcfs" style={{ width: `${100 - gtdShare}%` }} />
            </div>
            <div className="split-legend">
              <span>GTD <span className="num">{raffle.gtd}</span></span>
              <span>FCFS <span className="num">{raffle.fcfs}</span></span>
              <span><span className="num">{raffle.entries}</span> entries</span>
            </div>
          </div>
        ) : (
          <p className="alloc">
            <span>GTD <span className="num">{raffle.gtd}</span></span>
            <span>FCFS <span className="num">{raffle.fcfs}</span></span>
            <span><span className="num">{raffle.entries}</span> entries</span>
          </p>
        )}
      </div>
      {staff === "staff" ? (
        <button type="button" className="btn manage-btn" onClick={() => openManage(raffle.id)}>
          Manage
        </button>
      ) : null}
    </article>
  );
}

export function RaffleList({ limit }: { limit?: number }) {
  const { raffles } = useLab();
  const list = limit ? raffles.slice(0, limit) : raffles;
  return (
    <div className="raffle-list">
      {list.map((r) => (
        <RaffleCard key={r.id} raffle={r} />
      ))}
    </div>
  );
}

export function CreateForm() {
  const { createRaffle } = useLab();
  const [title, setTitle] = useState("");
  const [gtd, setGtd] = useState(4);
  const [fcfs, setFcfs] = useState(4);
  const [error, setError] = useState("");
  return (
    <form
      className="panel create-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) {
          setError("Add a raffle title");
          return;
        }
        setError("");
        createRaffle({ title, gtd, fcfs });
        setTitle("");
      }}
    >
      <p className="kicker">Create</p>
      <h2>New raffle</h2>
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Compas allowlist" />
      </label>
      {error ? <p className="warn" role="alert">{error}</p> : null}
      <div className="two">
        <label>
          GTD spots
          <input type="number" min={0} value={gtd} onChange={(e) => setGtd(Number(e.target.value) || 0)} />
        </label>
        <label>
          FCFS spots
          <input type="number" min={0} value={fcfs} onChange={(e) => setFcfs(Number(e.target.value) || 0)} />
        </label>
      </div>
      <button type="submit" className="btn primary">Create raffle</button>
    </form>
  );
}

export function ManageDrawer() {
  const { manageId, closeManage, raffles, staff, togglePause, draw, cycleWinner, exportSheet } = useLab();
  const ref = useRef<HTMLDialogElement>(null);
  const raffle = raffles.find((r) => r.id === manageId) ?? null;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (manageId && staff === "staff") {
      if (!el.open) el.showModal();
    } else if (el.open) {
      el.close();
    }
  }, [manageId, staff]);

  const gtdWinners = raffle?.winners.filter((w) => w.allocation === "GTD") ?? [];
  const fcfsWinners = raffle?.winners.filter((w) => w.allocation === "FCFS") ?? [];
  const dupes = raffle ? new Set(raffle.winners.map((w) => w.entrantId)).size !== raffle.winners.length : false;

  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-labelledby="manage-title"
      onClose={closeManage}
      onClick={(e) => {
        if (e.target === ref.current) closeManage();
      }}
    >
      {raffle ? (
        <div className="drawer-inner">
          <header className="drawer-head">
            <div>
              <p className="kicker">Raffle manager</p>
              <h2 id="manage-title">{raffle.title}</h2>
            </div>
            <button type="button" className="icon-btn" onClick={closeManage} aria-label="Close manager">
              <X size={18} strokeWidth={1.75} />
            </button>
          </header>
          <p className="muted">{statusLabel(raffle.status)} · {raffle.gtd} GTD · {raffle.fcfs} FCFS · {raffle.entries} entries</p>
          <div className="drawer-actions">
            <button
              type="button"
              className="btn"
              onClick={() => togglePause(raffle.id)}
              disabled={raffle.status !== "LIVE" && raffle.status !== "PAUSED"}
            >
              {raffle.status === "PAUSED" ? <Play size={16} strokeWidth={1.75} /> : <Pause size={16} strokeWidth={1.75} />}
              {raffle.status === "PAUSED" ? "Resume" : "Pause"}
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={() => draw(raffle.id)}
              disabled={raffle.status === "PAUSED" || raffle.status === "UPCOMING"}
            >
              Draw winners
            </button>
            <button type="button" className="btn" onClick={() => exportSheet(raffle.id)} disabled={raffle.winners.length === 0}>
              <Download size={16} strokeWidth={1.75} />
              Export winner sheet
            </button>
          </div>
          {raffle.status === "PAUSED" ? <p className="warn">Resume the raffle before drawing</p> : null}
          {raffle.drawn ? (
            <div className="winners">
              <p className="small muted">
                {dupes ? "Duplicate winners found" : "GTD and FCFS drawn together, no duplicate winners"}
              </p>
              <WinnerGroup title="GTD" items={gtdWinners} raffleId={raffle.id} onCycle={cycleWinner} />
              <WinnerGroup title="FCFS" items={fcfsWinners} raffleId={raffle.id} onCycle={cycleWinner} />
            </div>
          ) : (
            <p className="muted">No winners yet. Draw runs GTD first, then FCFS from the remaining entrants.</p>
          )}
        </div>
      ) : null}
    </dialog>
  );
}

function WinnerGroup({
  title,
  items,
  raffleId,
  onCycle,
}: {
  title: string;
  items: Raffle["winners"];
  raffleId: string;
  onCycle: (raffleId: string, entrantId: string) => void;
}) {
  return (
    <section>
      <h3>{title} <span className="num muted">{items.length}</span></h3>
      <ul className="winner-list">
        {items.map((w) => (
          <li key={w.entrantId}>
            <div>
              <strong>{w.name}</strong>
              <span className="wallet">{w.wallet}</span>
            </div>
            <button type="button" className="status-btn" onClick={() => onCycle(raffleId, w.entrantId)}>
              {w.status}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

const NAV: { id: ViewId; label: string; icon: React.ReactNode }[] = [
  { id: "home", label: "Home", icon: <Home size={18} strokeWidth={1.75} /> },
  { id: "raffles", label: "Raffles", icon: <Ticket size={18} strokeWidth={1.75} /> },
  { id: "create", label: "Create", icon: <Plus size={18} strokeWidth={1.75} /> },
  { id: "manage", label: "Manage", icon: <Settings2 size={18} strokeWidth={1.75} /> },
  { id: "profile", label: "Profile", icon: <User size={18} strokeWidth={1.75} /> },
];

export function BottomNav() {
  const { view, setView, staff, raffles, openManage } = useLab();
  return (
    <nav className="bottom-nav" aria-label="Primary">
      {NAV.map((item) => (
        <button
          key={item.id}
          type="button"
          className={view === item.id ? "on" : ""}
          aria-current={view === item.id ? "page" : undefined}
          onClick={() => {
            if (item.id === "manage") {
              setView("manage");
              if (staff === "staff") {
                const live = raffles.find((r) => r.status === "LIVE" || r.status === "PAUSED") ?? raffles[0];
                if (live) openManage(live.id);
              }
              return;
            }
            setView(item.id);
          }}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

export function TopNav() {
  const { view, setView } = useLab();
  return (
    <nav className="top-nav" aria-label="Sections">
      {NAV.map((item) => (
        <button key={item.id} type="button" className={view === item.id ? "on" : ""} aria-current={view === item.id ? "page" : undefined} onClick={() => setView(item.id)}>
          {item.label}
        </button>
      ))}
    </nav>
  );
}

export function ManageIndex() {
  const { staff, raffles, openManage } = useLab();
  if (staff !== "staff") {
    return (
      <section className="panel">
        <h2>Manage</h2>
        <p className="muted">Only Admin and CM can manage raffles. Switch to Admin / CM to open the manager.</p>
      </section>
    );
  }
  return (
    <section>
      <div className="section-head">
        <h2>Manage raffles</h2>
      </div>
      <div className="raffle-list">
        {raffles.map((r) => (
          <article key={r.id} className="raffle-card">
            <img className="raffle-art" src={r.art} alt="" width={64} height={64} />
            <div className="raffle-body">
              <h3>{r.title}</h3>
              <p className="muted">{statusLabel(r.status)}</p>
            </div>
            <button type="button" className="btn manage-btn" onClick={() => openManage(r.id)}>Manage</button>
          </article>
        ))}
      </div>
    </section>
  );
}
