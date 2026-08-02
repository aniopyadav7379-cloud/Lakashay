import { flights, maintenance, baggage, staff } from "./data";
import type { Flight } from "./types";

export function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

const TIMELINE_ON_TIME = [
  "Scheduled", "Scheduled", "Scheduled", "Boarding", "Boarding",
  "Final Call", "Departed", "Departed", "En Route", "En Route",
  "En Route", "Approach", "Landed", "Landed",
];
const TIMELINE_DELAYED = [
  "Scheduled", "Delayed", "Delayed", "Delayed", "Boarding",
  "Final Call", "Departed", "Departed", "En Route", "En Route",
  "Approach", "Landed", "Landed", "Delayed",
];
const TIMELINE_HEAVY_DELAY = [
  "Delayed", "Delayed", "Delayed", "Delayed", "Delayed",
  "Boarding", "Final Call", "Departed", "En Route", "En Route",
  "Approach", "Landed",
];

export function liveTimelineFor(f: Flight): string[] {
  if (f.delayMin >= 90) return TIMELINE_HEAVY_DELAY;
  if (f.delayMin > 15) return TIMELINE_DELAYED;
  return TIMELINE_ON_TIME;
}

export function livePhase(f: Flight, tick: number): string {
  const tl = liveTimelineFor(f);
  const offset = hashStr(f.id) % tl.length;
  return tl[(offset + Math.floor(tick / 2)) % tl.length];
}

export function liveGate(f: Flight, tick: number): string {
  // gate occasionally reassigns for a subset of flights (gate change simulation)
  const h = hashStr(f.id + "gate");
  if (h % 11 === 0 && Math.floor(tick / 7) % 2 === 1) {
    const alt = 1 + ((h + tick) % 36);
    return `B${alt}`;
  }
  return f.gate;
}

export interface LiveAlert {
  id: string;
  tone: "critical" | "amber" | "signal" | "azure";
  title: string;
  detail: string;
  time: number;
}

const delayedFlights = flights.filter((f) => f.delayMin > 20);
const heavyDelayFlights = flights.filter((f) => f.delayMin >= 90);
const groundedCandidates = maintenance.slice(0, 60);
const bagPool = baggage.slice(0, 400);
const staffPool = staff.slice(0, 200);

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

let seq = 0;

export function generateAlert(): LiveAlert {
  seq += 1;
  const roll = Math.random();
  const time = Date.now();

  if (roll < 0.22 && heavyDelayFlights.length) {
    const f = pick(heavyDelayFlights);
    return {
      id: `al-${seq}`, tone: "critical", time,
      title: `${f.airline} ${f.id} severely delayed`,
      detail: `Now ${f.delayMin + Math.floor(Math.random() * 10)}m late to ${f.dest} · ${f.delayReason ?? "OPS"} · Gate ${f.gate}`,
    };
  }
  if (roll < 0.45 && delayedFlights.length) {
    const f = pick(delayedFlights);
    return {
      id: `al-${seq}`, tone: "amber", time,
      title: `${f.airline} ${f.id} delay updated`,
      detail: `${f.origin} → ${f.dest} · ${f.delayMin}m late · ${f.delayReason ?? "OPS"}`,
    };
  }
  if (roll < 0.6) {
    const f = pick(flights);
    return {
      id: `al-${seq}`, tone: "azure", time,
      title: `Gate ${f.gate} boarding update`,
      detail: `${f.airline} ${f.id} to ${f.dest} · boarding in progress`,
    };
  }
  if (roll < 0.75 && groundedCandidates.length) {
    const m = pick(groundedCandidates);
    return {
      id: `al-${seq}`, tone: "amber", time,
      title: `Engineering: ${m.aircraft} under inspection`,
      detail: `${m.issue} · ${m.component} · assigned to ${m.engineer}`,
    };
  }
  if (roll < 0.88 && bagPool.length) {
    const b = pick(bagPool);
    return {
      id: `al-${seq}`, tone: "signal", time,
      title: `Baggage belt update — ${b.location}`,
      detail: `Tag ${b.id} · ${b.weight}kg · ${b.stage} at ${b.area}`,
    };
  }
  if (staffPool.length) {
    const s = pick(staffPool);
    return {
      id: `al-${seq}`, tone: "signal", time,
      title: `Shift check-in · ${s.dept}`,
      detail: `${s.name} on duty at ${s.terminal} ${s.location} until ${s.end.slice(11, 16)}`,
    };
  }
  return {
    id: `al-${seq}`, tone: "azure", time,
    title: "Operations normal",
    detail: "All checkpoints within nominal thresholds",
  };
}
