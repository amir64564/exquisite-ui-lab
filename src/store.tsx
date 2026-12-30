import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  ENTRANTS,
  INITIAL_RAFFLES,
  compasImageUrl,
  compasOpenseaUrl,
  drawGtdAndFcfs,
  nextWinnerStatus,
  ticketTotal,
  winnersCsv,
  type CompasCatalog,
  type Raffle,
  type StaffRole,
  type VersionId,
  type ViewId,
} from "./data";

interface Pfp {
  tokenId: number;
  src: string;
  label: string;
  opensea: string;
}

interface LabState {
  version: VersionId;
  view: ViewId;
  staff: StaffRole;
  held: Set<string>;
  raffles: Raffle[];
  manageId: string | null;
  pfp: Pfp | null;
  pfpBusy: boolean;
  catalogReady: boolean;
  setVersion: (v: VersionId) => void;
  setView: (v: ViewId) => void;
  setStaff: (r: StaffRole) => void;
  toggleRole: (id: string) => void;
  openManage: (id: string) => void;
  closeManage: () => void;
  togglePause: (id: string) => void;
  draw: (id: string) => void;
  cycleWinner: (raffleId: string, entrantId: string) => void;
  exportSheet: (id: string) => void;
  changePfp: () => void;
  createRaffle: (input: { title: string; gtd: number; fcfs: number }) => void;
  tickets: { eligible: boolean; total: number; extras: number };
}

const Ctx = createContext<LabState | null>(null);

function versionFromPath(pathname: string): VersionId {
  if (pathname.startsWith("/v2")) return "v2";
  if (pathname.startsWith("/v3")) return "v3";
  return "v1";
}

let catalogPromise: Promise<CompasCatalog> | null = null;
function loadCatalog(): Promise<CompasCatalog> {
  if (!catalogPromise) {
    catalogPromise = fetch("/compas/compas-by-harto.json").then((r) => {
      if (!r.ok) throw new Error("catalog");
      return r.json() as Promise<CompasCatalog>;
    });
  }
  return catalogPromise;
}

function pfpFromEntry(entry: [number, string, string]): Pfp {
  return {
    tokenId: entry[0],
    src: compasImageUrl(entry[1], entry[2]),
    label: `Compas #${entry[0]}`,
    opensea: compasOpenseaUrl(entry[0]),
  };
}

export function LabProvider({ children }: { children: React.ReactNode }) {
  const [version, setVersionState] = useState<VersionId>(() => versionFromPath(window.location.pathname));
  const [view, setView] = useState<ViewId>("home");
  const [staff, setStaff] = useState<StaffRole>("staff");
  const [held, setHeld] = useState<Set<string>>(
    () => new Set(["preset-nouvelle-vague", "preset-exe-coded", "preset-praedium"])
  );
  const [raffles, setRaffles] = useState<Raffle[]>(INITIAL_RAFFLES);
  const [manageId, setManageId] = useState<string | null>(null);
  const [pfp, setPfp] = useState<Pfp | null>(null);
  const [pfpBusy, setPfpBusy] = useState(false);
  const [catalogReady, setCatalogReady] = useState(false);

  useEffect(() => {
    const onPop = () => setVersionState(versionFromPath(window.location.pathname));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.version = version;
    document.title = `Exquisite · ${version.toUpperCase()}`;
  }, [version]);

  useEffect(() => {
    let alive = true;
    loadCatalog()
      .then((catalog) => {
        if (!alive || catalog.length === 0) return;
        const entry = catalog[Math.floor(Math.random() * catalog.length)];
        setPfp(pfpFromEntry(entry));
        setCatalogReady(true);
      })
      .catch(() => {
        if (alive) setCatalogReady(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const setVersion = (v: VersionId) => {
    setVersionState(v);
    const path = `/${v}`;
    if (window.location.pathname !== path) window.history.pushState({}, "", path);
  };

  const toggleRole = (id: string) => {
    setHeld((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const changePfp = () => {
    setPfpBusy(true);
    loadCatalog()
      .then((catalog) => {
        if (!catalog.length) return;
        let entry = catalog[Math.floor(Math.random() * catalog.length)];
        let guard = 0;
        while (pfp && entry[0] === pfp.tokenId && guard < 8) {
          entry = catalog[Math.floor(Math.random() * catalog.length)];
          guard++;
        }
        setPfp(pfpFromEntry(entry));
        setCatalogReady(true);
      })
      .finally(() => setPfpBusy(false));
  };

  const value = useMemo<LabState>(() => {
    const tickets = ticketTotal(held);
    return {
      version,
      view,
      staff,
      held,
      raffles,
      manageId,
      pfp,
      pfpBusy,
      catalogReady,
      setVersion,
      setView,
      setStaff,
      toggleRole,
      changePfp,
      openManage: (id) => {
        if (staff !== "staff") return;
        setManageId(id);
      },
      closeManage: () => setManageId(null),
      togglePause: (id) => {
        setRaffles((prev) =>
          prev.map((r) => {
            if (r.id !== id) return r;
            if (r.status === "LIVE") return { ...r, status: "PAUSED" };
            if (r.status === "PAUSED") return { ...r, status: "LIVE" };
            return r;
          })
        );
      },
      draw: (id) => {
        setRaffles((prev) =>
          prev.map((r) => {
            if (r.id !== id || r.status === "PAUSED" || r.status === "UPCOMING") return r;
            const winners = drawGtdAndFcfs(r, ENTRANTS);
            return { ...r, winners, drawn: true, status: "ENDED" };
          })
        );
      },
      cycleWinner: (raffleId, entrantId) => {
        setRaffles((prev) =>
          prev.map((r) =>
            r.id !== raffleId
              ? r
              : {
                  ...r,
                  winners: r.winners.map((w) =>
                    w.entrantId === entrantId ? { ...w, status: nextWinnerStatus(w.status) } : w
                  ),
                }
          )
        );
      },
      exportSheet: (id) => {
        const raffle = raffles.find((r) => r.id === id);
        if (!raffle || raffle.winners.length === 0) return;
        const blob = new Blob([winnersCsv(raffle)], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${raffle.id}-winner-sheet.csv`;
        a.click();
        URL.revokeObjectURL(url);
      },
      createRaffle: ({ title, gtd, fcfs }) => {
        const id = `gw-${Date.now().toString(36)}`;
        setRaffles((prev) => [
          {
            id,
            title: title.trim() || "Untitled raffle",
            partner: "Exquisite",
            prize: `${gtd} GTD + ${fcfs} FCFS`,
            status: "LIVE",
            gtd,
            fcfs,
            entries: 0,
            art: "/collections/pol-2.webp",
            ends: "New",
            winners: [],
            drawn: false,
          },
          ...prev,
        ]);
        setView("raffles");
      },
      tickets,
    };
  }, [version, view, staff, held, raffles, manageId, pfp, pfpBusy, catalogReady]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLab(): LabState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("LabProvider missing");
  return ctx;
}
