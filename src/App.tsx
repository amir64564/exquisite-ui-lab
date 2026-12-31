import { useEffect, useRef, useState } from "react";
import { Check, Copy, Pencil, RefreshCw, X, Gift, UserRound } from "lucide-react";

type Status = "Live" | "Upcoming" | "Ended";
type Version = 1 | 2 | 3;
type Tab = "giveaways" | "profile";

interface Drop {
  id: string;
  title: string;
  image: string;
  chain: "Bitcoin" | "Ethereum";
  status: Status;
  minutes: number;
  entrants: number;
  bg: string;
  kind: "pixel" | "flat" | "fill";
  won?: "GTD" | "FCFS";
}

const c = (name: string) => "/collections/" + name + ".webp";

const DROPS: Drop[] = [
  { id: "flora-1", title: "Floraforms by HARTO", image: c("floraforms-4"), chain: "Bitcoin", status: "Live", minutes: 258, entrants: 238, bg: "#8d3d35", kind: "fill" },
  { id: "compas-1", title: "Compas by HARTO", image: c("compas-3"), chain: "Ethereum", status: "Live", minutes: 342, entrants: 184, bg: "#4b5bac", kind: "pixel" },
  { id: "ratio-1", title: "The Golden Ratio", image: c("golden-ratio-5"), chain: "Bitcoin", status: "Live", minutes: 495, entrants: 162, bg: "#ffffff", kind: "flat" },
  { id: "exquisite-1", title: "Exquisite", image: c("exquisite-5"), chain: "Bitcoin", status: "Live", minutes: 760, entrants: 297, bg: "#4b5bac", kind: "pixel" },
  { id: "pol-1", title: "POL: The Paradox", image: c("pol-2"), chain: "Ethereum", status: "Live", minutes: 1135, entrants: 119, bg: "#f5edb0", kind: "flat" },
  { id: "compas-2", title: "Compas Atelier", image: c("compas-4"), chain: "Ethereum", status: "Live", minutes: 1740, entrants: 86, bg: "#4b5bac", kind: "pixel" },
  { id: "flora-up", title: "Floraforms by HARTO", image: c("floraforms-2"), chain: "Bitcoin", status: "Upcoming", minutes: 2880, entrants: 0, bg: "#566b37", kind: "fill" },
  { id: "compas-up", title: "Compas by HARTO", image: c("compas-1"), chain: "Ethereum", status: "Upcoming", minutes: 4320, entrants: 0, bg: "#4b5bac", kind: "pixel" },
  { id: "exquisite-end", title: "Exquisite", image: c("exquisite-2"), chain: "Bitcoin", status: "Ended", minutes: 0, entrants: 312, bg: "#4b5bac", kind: "pixel", won: "GTD" },
  { id: "flora-end", title: "Floraforms by HARTO", image: c("floraforms-6"), chain: "Bitcoin", status: "Ended", minutes: 0, entrants: 205, bg: "#c5bda9", kind: "fill" },
  { id: "pol-end", title: "POL: The Paradox", image: c("pol-3"), chain: "Ethereum", status: "Ended", minutes: 0, entrants: 143, bg: "#c7b064", kind: "flat" },
];


const PFPS = [
  { src: "/compas/compas-10000.svg", name: "Compas #10000" },
  { src: "/compas/compas-9878.svg", name: "Compas #9878" },
  { src: "/compas/compas-9955.svg", name: "Compas #9955" },
  { src: "/compas/compas-9997.svg", name: "Compas #9997" },
  { src: "/compas/pfp-01.svg", name: "Compas 1" },
  { src: "/compas/pfp-02.svg", name: "Compas 2" },
  { src: "/compas/pfp-03.svg", name: "Compas 3" },
  { src: "/compas/pfp-04.svg", name: "Compas 4" },
];

const CONCEPTS = [
  { id: 1 as Version, name: "Gallery Paper" },
  { id: 2 as Version, name: "Obsidian Art" },
  { id: 3 as Version, name: "Drops Board" },
];

const STORAGE = "exquisite-ui-lab-2026-concepts";
const START = Date.now();

interface Saved {
  joined: string[];
  wallet: string;
  pfp: number;
  verified: boolean;
}

const INITIAL: Saved = {
  joined: ["compas-1", "exquisite-end", "flora-end"],
  wallet: "0xA19b77c2E8401fD94b210C88e4D93a771bC40e21",
  pfp: 1,
  verified: true,
};

function readVersion(): Version {
  const p = new URLSearchParams(window.location.search).get("v");
  return p === "2" ? 2 : p === "3" ? 3 : 1;
}

function load(): Saved {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (!raw) return INITIAL;
    const s = JSON.parse(raw) as Partial<Saved>;
    return {
      joined: Array.isArray(s.joined) ? s.joined.filter((id): id is string => typeof id === "string" && DROPS.some(d => d.id === id)) : INITIAL.joined,
      wallet: typeof s.wallet === "string" ? s.wallet : INITIAL.wallet,
      pfp: typeof s.pfp === "number" && PFPS[s.pfp] ? s.pfp : INITIAL.pfp,
      verified: typeof s.verified === "boolean" ? s.verified : INITIAL.verified,
    };
  } catch {
    return INITIAL;
  }
}

function formatTime(drop: Drop, now: number): string {
  if (drop.status === "Ended") return "Ended";
  const remaining = Math.max(0, Math.ceil((drop.minutes * 60000 - (now - START)) / 60000));
  const days = Math.floor(remaining / 1440);
  const hours = Math.floor((remaining % 1440) / 60);
  const mins = remaining % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return days > 0 ? pad(days) + "d " + pad(hours) + "h" : pad(hours) + "h " + pad(mins) + "m";
}

function validWallet(value: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(value) ||
    /^bc1[ac-hj-np-z02-9]{25,87}$/i.test(value) ||
    /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(value);
}

function Art({ drop, eager = false, full = false }: { drop: Drop; eager?: boolean; full?: boolean }) {
  const src = full ? drop.image.replace("/collections/", "/art/") : drop.image;
  return (
    <img
      src={src}
      alt={drop.title}
      width={240}
      height={240}
      loading={eager ? "eager" : "lazy"}
      className={"art art-" + drop.kind}
      draggable={false}
    />
  );
}

export function App() {
  const [version, setVersion] = useState<Version>(readVersion);
  const [tab, setTab] = useState<Tab>("giveaways");
  const [filter, setFilter] = useState<Status>("Live");
  const [saved, setSaved] = useState<Saved>(load);
  const [now, setNow] = useState(START);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [walletError, setWalletError] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [picker, setPicker] = useState(false);
  const [personalFilter, setPersonalFilter] = useState<"Entered" | "Won">("Entered");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onPop = () => setVersion(readVersion());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const theme = version === 1 ? "#F4F1EA" : version === 2 ? "#050506" : "#0A0B0D";
    document.documentElement.style.backgroundColor = theme;
    document.documentElement.style.colorScheme = version === 1 ? "light" : "dark";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme);
    document.title = "EXQUISITE — " + CONCEPTS[version - 1].name;
  }, [version]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE, JSON.stringify(saved)); } catch { /* Storage may be unavailable. */ }
  }, [saved]);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(t);
  }, [copied]);

  useEffect(() => {
    if (!verifying) return;
    const t = window.setTimeout(() => {
      setSaved(s => ({ ...s, verified: true }));
      setVerifying(false);
    }, 650);
    return () => window.clearTimeout(t);
  }, [verifying]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (picker && !el.open) el.showModal();
    if (!picker && el.open) el.close();
  }, [picker]);

  function switchVersion(v: Version, e: React.MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (v !== version) {
      window.history.pushState(null, "", "/?v=" + v);
      setVersion(v);
      window.scrollTo(0, 0);
    }
  }

  function navigate(next: Tab) {
    setTab(next);
    setEditing(false);
    setWalletError("");
    window.scrollTo(0, 0);
  }

  function toggle(drop: Drop) {
    if (drop.status !== "Live") return;
    setSaved(s => ({
      ...s,
      joined: s.joined.includes(drop.id) ? s.joined.filter(id => id !== drop.id) : [...s.joined, drop.id],
    }));
  }

  async function copyWallet() {
    try {
      try {
        await navigator.clipboard.writeText(saved.wallet);
      } catch {
        const area = document.createElement("textarea");
        area.value = saved.wallet;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        area.remove();
        if (!ok) throw new Error("Copy failed");
      }
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
  }

  function saveWallet(e: React.FormEvent) {
    e.preventDefault();
    const value = draft.trim();
    if (!validWallet(value)) {
      setWalletError("Enter a valid Ethereum or Bitcoin address");
      return;
    }
    setSaved(s => ({ ...s, wallet: value }));
    setEditing(false);
    setWalletError("");
    setCopied(false);
  }

  const visible = DROPS.filter(d => d.status === filter);
  const tickets = saved.verified ? "11x" : "—";

  function Join({ drop }: { drop: Drop }) {
    const joined = saved.joined.includes(drop.id);
    if (drop.status !== "Live") {
      return (
        <button className="join" disabled>
          {drop.status === "Upcoming" ? "Soon" : drop.won && joined ? "Won" : "Ended"}
        </button>
      );
    }
    return (
      <button
        type="button"
        className={"join" + (joined ? " is-joined" : "")}
        onClick={() => toggle(drop)}
        aria-pressed={joined}
        aria-label={"Join " + drop.title}
        title={joined ? "Leave giveaway" : "Join giveaway"}
      >
        {joined && <Check size={16} strokeWidth={1.8} aria-hidden="true" />}
        {joined ? "Joined" : "Join"}
      </button>
    );
  }

  function entrants(d: Drop) {
    const initial = INITIAL.joined.includes(d.id) ? 1 : 0;
    const current = saved.joined.includes(d.id) ? 1 : 0;
    return d.entrants - initial + current;
  }

  const nav = (
    <nav className="main-nav" aria-label="Main">
      <button className={tab === "giveaways" ? "active" : ""} aria-current={tab === "giveaways" ? "page" : undefined} onClick={() => navigate("giveaways")}>
        <Gift className="nav-icon" size={18} strokeWidth={1.5} aria-hidden="true" /><span>Giveaways</span>
      </button>
      <button className={tab === "profile" ? "active" : ""} aria-current={tab === "profile" ? "page" : undefined} onClick={() => navigate("profile")}>
        <UserRound className="nav-icon" size={18} strokeWidth={1.5} aria-hidden="true" /><span>Profile</span>
      </button>
    </nav>
  );

  const filters = (
    <div className="toolbar">
      <div className="filters" role="group" aria-label="Giveaway status">
        {(["Live", "Upcoming", "Ended"] as Status[]).map(f => (
          <button key={f} className={filter === f ? "active" : ""} aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === "Live" && <span className="live-dot" aria-hidden="true" />}
            {f}
            <span className="filter-count">{DROPS.filter(d => d.status === f).length}</span>
          </button>
        ))}
      </div>
      <button className="ticket-summary mono" onClick={() => navigate("profile")}>{tickets} tickets</button>
    </div>
  );

  function Gallery() {
    return (
      <div className="gallery-grid">
        {visible.map((d, i) => (
          <article className="gallery-card" key={d.id} data-drop={d.id}>
            <div className="plate"><Art drop={d} eager={i < 3} /></div>
            <div className="gallery-caption">
              <div className="gallery-title-row">
                <h2>{d.title}</h2>
                <span className="chain">{d.chain}</span>
              </div>
              <div className="gallery-line mono">
                <span>4 GTD · 4 FCFS</span>
                <span className="time">{formatTime(d, now)}</span>
              </div>
              <div className="gallery-action">
                <div className="gallery-meta mono">
                  <span>{entrants(d)} entrants</span>
                  <span>{tickets}</span>
                </div>
                <Join drop={d} />
              </div>
            </div>
          </article>
        ))}
      </div>
    );
  }

  function Obsidian() {
    return (
      <div className="obsidian-grid">
        {visible.map((d, i) => (
          <article className={"obsidian-card kind-" + d.kind} key={d.id} data-drop={d.id} style={{ backgroundColor: d.bg }}>
            <Art drop={d} eager={i < 3} full />
            <div className="obsidian-top">
              <span className="obsidian-chain">{d.chain}</span>
              <span className="obsidian-time mono">{formatTime(d, now)}</span>
            </div>
            <div className="obsidian-bottom">
              <h2>{d.title}</h2>
              <div className="obsidian-details mono">
                <span>4 GTD · 4 FCFS</span>
                <span>{formatTime(d, now)}</span>
              </div>
              <div className="obsidian-action">
                <div className="obsidian-meta mono">
                  <span>{entrants(d)} entrants</span>
                  <span>{tickets}</span>
                </div>
                <Join drop={d} />
              </div>
            </div>
          </article>
        ))}
      </div>
    );
  }

  function Board() {
    const featured = visible[0];
    const rest = visible.slice(1);
    return (
      <div className="board">
        {featured && (
          <article className="featured" data-drop={featured.id}>
            <div className="featured-art"><Art drop={featured} eager /></div>
            <div className="featured-content">
              <div className="featured-top">
                <span className="chain">{featured.chain}</span>
                <span className="featured-status">{featured.status === "Live" && <span className="live-dot" />}{featured.status}</span>
              </div>
              <h2>{featured.title}</h2>
              <div className="featured-bottom">
                <div className="featured-data">
                  <div><span className="label">Spots</span><strong className="mono">4 GTD · 4 FCFS</strong></div>
                  <div className="featured-entrants"><span className="label">Entrants</span><strong className="mono">{entrants(featured)}</strong></div>
                  <div className="featured-tickets"><span className="label">Tickets</span><strong className="mono">{tickets}</strong></div>
                </div>
                <div className="featured-action">
                  <div className="featured-time">
                    <span className="label">{featured.status === "Upcoming" ? "Starts in" : featured.status === "Ended" ? "Status" : "Ends in"}</span>
                    <strong className="mono">{formatTime(featured, now)}</strong>
                  </div>
                  <Join drop={featured} />
                </div>
              </div>
            </div>
          </article>
        )}
        <div className="board-list">
          <div className="board-head" aria-hidden="true">
            <span>Project</span><span>Spots</span><span>{filter === "Upcoming" ? "Starts in" : "Ends in"}</span><span>Entrants</span><span>Tickets</span><span />
          </div>
          {rest.map(d => (
            <article className="board-row" key={d.id} data-drop={d.id}>
              <div className="row-art"><Art drop={d} eager /></div>
              <div className="row-project"><h2>{d.title}</h2><span className="chain">{d.chain}</span></div>
              <div className="row-spots mono">4 GTD · 4 FCFS</div>
              <div className="row-time mono">{formatTime(d, now)}</div>
              <div className="row-entrants mono"><span>{entrants(d)}</span><span className="mobile-only"> entrants · {tickets}</span></div>
              <div className="row-tickets mono">{tickets}</div>
              <div className="row-action"><Join drop={d} /></div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  const mine = DROPS.filter(d => saved.joined.includes(d.id));
  const wins = mine.filter(d => d.won);
  const personalShown = personalFilter === "Won" ? wins : mine;

  return (
    <div className={"app v" + version}>
      <nav className="switcher" aria-label="Design concept">
        {CONCEPTS.map(concept => (
          <a key={concept.id} href={"/?v=" + concept.id} className={version === concept.id ? "active" : ""} aria-current={version === concept.id ? "true" : undefined} onClick={e => switchVersion(concept.id, e)}>
            {concept.id} · {concept.name}
          </a>
        ))}
      </nav>

      <div className="shell">
        <header className="header">
          <button className="brand" onClick={() => navigate("giveaways")}>EXQUISITE</button>
          {nav}
          {version === 3 && (
            <div className="side-profile">
              <img src={PFPS[saved.pfp].src} alt="" width={36} height={36} />
              <span className="mono">{tickets}</span>
            </div>
          )}
        </header>

        <main className="main">
          {tab === "giveaways" ? (
            <>
              <h1 className="sr-only">Giveaways</h1>
              {filters}
              {version === 1 ? Gallery() : version === 2 ? Obsidian() : Board()}
            </>
          ) : (
            <section className="profile" aria-labelledby="profile-title">
              <h1 id="profile-title">Profile</h1>
              <div className="profile-grid">
                <div className="profile-identity">
                  <img className="profile-pfp" src={PFPS[saved.pfp].src} alt={PFPS[saved.pfp].name} width={240} height={240} />
                  <button className="secondary" onClick={() => setPicker(true)}>Change PFP</button>
                </div>

                <div className="profile-settings">
                  <div className="profile-section">
                    <h2>Wallet</h2>
                    {editing ? (
                      <form className="wallet-form" onSubmit={saveWallet}>
                        <label className="sr-only" htmlFor="wallet-input">Wallet address</label>
                        <input id="wallet-input" className="mono" value={draft} onChange={e => { setDraft(e.target.value); setWalletError(""); }} autoFocus autoComplete="off" spellCheck={false} aria-invalid={!!walletError} aria-describedby={walletError ? "wallet-error" : undefined} />
                        {walletError && <p id="wallet-error" className="error" role="alert">{walletError}</p>}
                        <div className="button-row">
                          <button className="primary" type="submit">Save</button>
                          <button className="secondary" type="button" onClick={() => { setEditing(false); setWalletError(""); }}>Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <p className="wallet-address mono">{saved.wallet}</p>
                        <div className="button-row">
                          <button className="secondary" onClick={copyWallet}>
                            {copied ? <Check size={16} strokeWidth={1.5} /> : <Copy size={16} strokeWidth={1.5} />}
                            {copied ? "Copied" : "Copy"}
                          </button>
                          <button className="secondary" onClick={() => { setDraft(saved.wallet); setEditing(true); }}>
                            <Pencil size={16} strokeWidth={1.5} />Edit
                          </button>
                        </div>
                        {copyError && <p className="error" role="alert">Could not copy wallet address</p>}
                      </>
                    )}
                  </div>

                  <div className="profile-section">
                    <h2>Discord · EXQUISITE</h2>
                    <p className="roles mono" aria-live="polite">
                      {saved.verified ? "11x · ✦ Nouvelle Vague + ✦ Avant-garde" : "Not verified"}
                    </p>
                    <button className="primary" disabled={verifying} onClick={() => setVerifying(true)}>
                      <RefreshCw size={16} strokeWidth={1.5} className={verifying ? "spin" : ""} />
                      {verifying ? "Verifying…" : "Verify roles"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="personal">
                <div className="personal-head">
                  <h2>My giveaways</h2>
                  <div className="filters" role="group" aria-label="My giveaways">
                    <button className={personalFilter === "Entered" ? "active" : ""} aria-pressed={personalFilter === "Entered"} onClick={() => setPersonalFilter("Entered")}>Entered <span className="filter-count">{mine.length}</span></button>
                    <button className={personalFilter === "Won" ? "active" : ""} aria-pressed={personalFilter === "Won"} onClick={() => setPersonalFilter("Won")}>Won <span className="filter-count">{wins.length}</span></button>
                  </div>
                </div>
                {personalShown.length === 0 ? (
                  <div className="empty">
                    <p>{personalFilter === "Won" ? "No wins yet" : "No entries yet"}</p>
                    <button className="secondary" onClick={() => navigate("giveaways")}>Giveaways</button>
                  </div>
                ) : (
                  <div className="personal-list">
                    {personalShown.map(d => (
                      <article className="personal-row" key={d.id}>
                        <div className="personal-art"><Art drop={d} /></div>
                        <div className="personal-info"><h3>{d.title}</h3><span className="chain">{d.chain}</span></div>
                        <div className="personal-time mono">{formatTime(d, now)}</div>
                        <div className={"personal-state mono" + (d.won ? " won" : "")}>
                          {d.won ? "Won · " + d.won : d.status === "Ended" ? "Not won" : "Entered · " + tickets}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </main>
      </div>

      <dialog ref={dialog} className="pfp-dialog" aria-labelledby="pfp-title" onClose={() => setPicker(false)} onClick={e => { if (e.target === e.currentTarget) setPicker(false); }}>
        <div className="dialog-inner">
          <div className="dialog-head">
            <h2 id="pfp-title">Change PFP</h2>
            <button className="icon-button" aria-label="Close" onClick={() => setPicker(false)}><X size={20} strokeWidth={1.5} /></button>
          </div>
          <div className="pfp-options">
            {PFPS.map((p, i) => (
              <button key={p.src} className={saved.pfp === i ? "selected" : ""} aria-label={p.name} aria-pressed={saved.pfp === i} onClick={() => { setSaved(s => ({ ...s, pfp: i })); setPicker(false); }}>
                <img src={p.src} alt="" width={128} height={128} />
                {saved.pfp === i && <span className="pfp-check"><Check size={14} strokeWidth={2} /></span>}
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </div>
  );
}
