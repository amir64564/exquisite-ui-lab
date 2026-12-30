export type VersionId = "v1" | "v2" | "v3";
export type ViewId = "home" | "raffles" | "create" | "manage" | "profile";
export type StaffRole = "staff" | "member";
export type RaffleStatus = "LIVE" | "PAUSED" | "UPCOMING" | "ENDED";
export type WinnerStatus = "Pending" | "DM Sent" | "Submitted";
export type Allocation = "GTD" | "FCFS";

export interface HartoCollection {
  slug: string;
  name: string;
  url: string;
  pixel?: boolean;
}

export const HARTO_COLLECTIONS: HartoCollection[] = [
  { slug: "exquisite", name: "Exquisite", url: "https://ord.net/collection/exquisite", pixel: true },
  { slug: "compas", name: "Compas by HARTO", url: "https://opensea.io/collection/compas-by-harto", pixel: true },
  { slug: "golden-ratio", name: "The Golden Ratio", url: "https://www.satflow.com/ordinals/the-golden-ratio" },
  { slug: "floraforms", name: "Floraforms by HARTO", url: "https://www.satflow.com/ordinals/floraforms-by-harto" },
  { slug: "pol", name: "POL: The Paradox", url: "https://opensea.io/collection/pol-the-paradox", pixel: true },
];

export interface RoleDef {
  id: string;
  name: string;
  bonus: number;
  required?: boolean;
}

export const EXQUISITE_ROLES: RoleDef[] = [
  { id: "preset-nouvelle-vague", name: "✦ Nouvelle Vague", bonus: 0, required: true },
  { id: "preset-exe-coded", name: "EXE Coded", bonus: 3 },
  { id: "preset-exe-booster", name: "EXE Booster", bonus: 2 },
  { id: "preset-exe-legend", name: "EXE LEGEND", bonus: 5 },
  { id: "preset-avant-garde", name: "✦ Avant-garde", bonus: 10 },
  { id: "preset-fondation", name: "✦ Fondation", bonus: 2 },
  { id: "preset-heritage", name: "✦ Héritage", bonus: 3 },
  { id: "preset-praedium", name: "✦ P R Æ D I U M", bonus: 5 },
  { id: "preset-cc", name: "✦ CC", bonus: 4 },
  { id: "preset-exe", name: "EXE", bonus: 1 },
];

export const DISCORD_INVITE = "https://discord.gg/harto-1052988856737210478";

export interface Entrant {
  id: string;
  name: string;
  wallet: string;
  tickets: number;
}

export interface Winner {
  entrantId: string;
  name: string;
  wallet: string;
  tickets: number;
  allocation: Allocation;
  status: WinnerStatus;
}

export interface Raffle {
  id: string;
  title: string;
  partner: string;
  prize: string;
  status: RaffleStatus;
  gtd: number;
  fcfs: number;
  entries: number;
  art: string;
  ends: string;
  winners: Winner[];
  drawn: boolean;
}

export const ENTRANTS: Entrant[] = [
  { id: "e1", name: "compas_holder", wallet: "0xA19b77c2E8401fD94b210C88e4D93a771bC40e21", tickets: 9 },
  { id: "e2", name: "web3_amir", wallet: "0x70d76a49b4fda77343b3e7480c93ece87c7bc511", tickets: 6 },
  { id: "e3", name: "atelier_lead", wallet: "0x620602E0b8e743e03C4DB01728b5889Eef7Eba3B", tickets: 8 },
  { id: "e4", name: "pixel_mira", wallet: "0x4c1e8a90b2d7f6c5a1e0d9b8c7a6f5e4d3c2b1a0", tickets: 4 },
  { id: "e5", name: "ratio_keeper", wallet: "0x91ab33c0d4e5f60718293a4b5c6d7e8f90123456", tickets: 11 },
  { id: "e6", name: "flora_ink", wallet: "0x22cd44e1f6a7b8091c2d3e4f5061728394a5b6c7", tickets: 3 },
  { id: "e7", name: "paradox_noa", wallet: "0x77fe10aa23bc45de67f8091a2b3c4d5e6f708192", tickets: 5 },
  { id: "e8", name: "nouvelle_kai", wallet: "0x08aa19bb2c3d4e5f60718293a4b5c6d7e8f90123", tickets: 2 },
  { id: "e9", name: "heritage_sol", wallet: "0x55bb66cc77dd88ee99ff00112233445566778899", tickets: 7 },
  { id: "e10", name: "cc_studio", wallet: "0x13aa24bb35cc46dd57ee68ff7900112233445566", tickets: 12 },
  { id: "e11", name: "legend_rio", wallet: "0xabcdef0123456789abcdef0123456789abcdef01", tickets: 6 },
  { id: "e12", name: "booster_lin", wallet: "0x1234567890abcdef1234567890abcdef12345678", tickets: 3 },
];

export const INITIAL_RAFFLES: Raffle[] = [
  {
    id: "gw-01",
    title: "Compas Atelier — Guaranteed WL Wave 4",
    partner: "Harto Atelier × Exquisite",
    prize: "4 GTD + 4 FCFS allowlist spots",
    status: "LIVE",
    gtd: 4,
    fcfs: 4,
    entries: 12,
    art: "/collections/compas-2.webp",
    ends: "Ends 31 Dec",
    winners: [],
    drawn: false,
  },
  {
    id: "gw-02",
    title: "Exquisite × Strays Free Mint Pass",
    partner: "Strays Collective",
    prize: "3 free mint passes",
    status: "LIVE",
    gtd: 2,
    fcfs: 1,
    entries: 9,
    art: "/collections/exquisite-3.webp",
    ends: "Ends 2 Jan",
    winners: [],
    drawn: false,
  },
  {
    id: "gw-03",
    title: "New Year Pixel Critique Collector Box",
    partner: "Exquisite Agents",
    prize: "5 collector boxes + 1 Compas",
    status: "UPCOMING",
    gtd: 3,
    fcfs: 2,
    entries: 0,
    art: "/collections/golden-ratio-2.webp",
    ends: "Opens 2 Jan",
    winners: [],
    drawn: false,
  },
  {
    id: "gw-04",
    title: "Atelier Genesis Allowlist Collab",
    partner: "Atelier Studio",
    prize: "3 Genesis allowlist spots",
    status: "ENDED",
    gtd: 2,
    fcfs: 1,
    entries: 11,
    art: "/collections/floraforms-1.webp",
    ends: "Drawn 16 Dec",
    drawn: true,
    winners: [
      { entrantId: "e5", name: "ratio_keeper", wallet: "0x91ab33c0d4e5f60718293a4b5c6d7e8f90123456", tickets: 11, allocation: "GTD", status: "Submitted" },
      { entrantId: "e10", name: "cc_studio", wallet: "0x13aa24bb35cc46dd57ee68ff7900112233445566", tickets: 12, allocation: "GTD", status: "DM Sent" },
      { entrantId: "e3", name: "atelier_lead", wallet: "0x620602E0b8e743e03C4DB01728b5889Eef7Eba3B", tickets: 8, allocation: "FCFS", status: "Pending" },
    ],
  },
];

export const COMPAS_CONTRACT = "0xed346cef754407662144336fd2835d3600168d1f";
export type CompasCatalog = [number, string, string][];

export function compasImageUrl(folder: string, file: string): string {
  return `https://raw2.seadn.io/ethereum/${COMPAS_CONTRACT}/${folder}/${file}.svg`;
}

export function compasOpenseaUrl(tokenId: number): string {
  return `https://opensea.io/assets/ethereum/${COMPAS_CONTRACT}/${tokenId}`;
}

export function ticketTotal(held: Set<string>): { eligible: boolean; total: number; extras: number } {
  const eligible = held.has("preset-nouvelle-vague");
  const extras = EXQUISITE_ROLES.filter((r) => !r.required && held.has(r.id)).reduce((s, r) => s + r.bonus, 0);
  return { eligible, extras, total: eligible ? 1 + extras : 0 };
}

function pickWeighted(pool: Entrant[]): Entrant {
  const total = pool.reduce((s, e) => s + Math.max(1, e.tickets), 0);
  let roll = Math.random() * total;
  for (const e of pool) {
    roll -= Math.max(1, e.tickets);
    if (roll <= 0) return e;
  }
  return pool[pool.length - 1];
}

export function drawGtdAndFcfs(raffle: Raffle, entrants: Entrant[]): Winner[] {
  const pool = entrants.slice(0, Math.max(raffle.entries, raffle.gtd + raffle.fcfs));
  const remaining = [...pool];
  const winners: Winner[] = [];
  const take = (count: number, allocation: Allocation) => {
    for (let i = 0; i < count && remaining.length > 0; i++) {
      const picked = pickWeighted(remaining);
      const idx = remaining.findIndex((e) => e.id === picked.id);
      remaining.splice(idx, 1);
      winners.push({
        entrantId: picked.id,
        name: picked.name,
        wallet: picked.wallet,
        tickets: picked.tickets,
        allocation,
        status: "Pending",
      });
    }
  };
  take(raffle.gtd, "GTD");
  take(raffle.fcfs, "FCFS");
  return winners;
}

export function nextWinnerStatus(status: WinnerStatus): WinnerStatus {
  if (status === "Pending") return "DM Sent";
  if (status === "DM Sent") return "Submitted";
  return "Pending";
}

export function winnersCsv(raffle: Raffle): string {
  const header = ["raffle", "allocation", "name", "wallet", "tickets", "status"];
  const rows = raffle.winners.map((w) => [raffle.title, w.allocation, w.name, w.wallet, String(w.tickets), w.status]);
  return [header, ...rows].map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(",")).join("\n");
}
