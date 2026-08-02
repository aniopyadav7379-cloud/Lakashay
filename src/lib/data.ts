import flightsRaw from "../data/flights.json";
import passengersRaw from "../data/passengers.json";
import baggageRaw from "../data/baggage.json";
import securityRaw from "../data/security.json";
import gateEventsRaw from "../data/gateEvents.json";
import staffRaw from "../data/staff.json";
import retailRaw from "../data/retail.json";
import maintenanceRaw from "../data/maintenance.json";
import type { Flight, Passenger, Bag, Screening, GateEvent, Staff, Retail, Maintenance } from "./types";

export const flights = flightsRaw as unknown as Flight[];
export const passengers = passengersRaw as unknown as Passenger[];
export const baggage = baggageRaw as unknown as Bag[];
export const security = securityRaw as unknown as Screening[];
export const gateEvents = gateEventsRaw as unknown as GateEvent[];
export const staff = staffRaw as unknown as Staff[];
export const retail = retailRaw as unknown as Retail[];
export const maintenance = maintenanceRaw as unknown as Maintenance[];

// ---- indices ----
function groupBy<T, K extends string | number>(arr: T[], key: (t: T) => K): Map<K, T[]> {
  const m = new Map<K, T[]>();
  for (const item of arr) {
    const k = key(item);
    const list = m.get(k);
    if (list) list.push(item); else m.set(k, [item]);
  }
  return m;
}

export const flightById = new Map(flights.map((f) => [f.id, f]));
export const passengersByFlight = groupBy(passengers, (p) => p.flightId);
export const baggageByFlight = groupBy(baggage, (b) => b.flightId);
export const gateEventsByFlight = groupBy(gateEvents, (g) => g.flightId);
export const maintenanceByFlight = groupBy(maintenance, (m) => m.flightId);
export const retailByFlight = groupBy(retail, (r) => r.flightId);
export const securityByFlight = groupBy(security, (s) => s.flightId);

// ---- generic helpers ----
export function count<T>(arr: T[], pred: (t: T) => boolean): number {
  let c = 0;
  for (const item of arr) if (pred(item)) c++;
  return c;
}

export function sum<T>(arr: T[], val: (t: T) => number): number {
  let s = 0;
  for (const item of arr) s += val(item) || 0;
  return s;
}

export function avg<T>(arr: T[], val: (t: T) => number): number {
  if (!arr.length) return 0;
  return sum(arr, val) / arr.length;
}

export function tally<T, K extends string>(arr: T[], key: (t: T) => K): { name: K; value: number }[] {
  const m = new Map<K, number>();
  for (const item of arr) {
    const k = key(item);
    m.set(k, (m.get(k) || 0) + 1);
  }
  return Array.from(m.entries()).map(([name, value]) => ({ name, value }));
}

export function topN<T>(items: { name: T; value: number }[], n: number) {
  return [...items].sort((a, b) => b.value - a.value).slice(0, n);
}

// ---- domain-specific aggregates ----
export const TERMINALS = Array.from(new Set(flights.map((f) => f.terminal))).sort();
export const AIRLINES = Array.from(new Set(flights.map((f) => f.airline))).sort();
export const STATUSES = Array.from(new Set(flights.map((f) => f.status))).sort();

export function kpis() {
  const total = flights.length;
  const onTime = count(flights, (f) => f.delayMin <= 15);
  const delayed = count(flights, (f) => f.delayMin > 15);
  const cancelled = count(flights, (f) => f.status === "Cancelled");
  const activeAircraft = new Set(flights.map((f) => f.reg)).size;
  const totalPax = passengers.length;
  const avgWaitSec = avg(security, (s) => s.processSec);
  const bagsInTransit = count(baggage, (b) => b.stage !== "Delivered");
  const groundedAircraft = count(maintenance, (m) => m.grounded || m.aog);
  const staffOnDuty = count(staff, (s) => !s.onLeave);
  const revenue = sum(retail, (r) => r.price * (r.qty || 1));
  return {
    total, onTime, delayed, cancelled, activeAircraft, totalPax,
    onTimePct: total ? Math.round((onTime / total) * 100) : 0,
    avgWaitSec: Math.round(avgWaitSec),
    bagsInTransit, groundedAircraft, staffOnDuty, revenue,
  };
}

export function fmtTime(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso.replace(" ", "T"));
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function fmtDate(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso.replace(" ", "T"));
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

export function fmtDateTime(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso.replace(" ", "T"));
  if (isNaN(d.getTime())) return iso;
  return `${fmtDate(iso)}, ${fmtTime(iso)}`;
}

const DEPT_LABELS: Record<string, string> = {
  OPS: "Operations", MTC: "Engineering", GH: "Ground Handling",
  CC: "Cabin Crew", RET: "Retail", SEC: "Security",
};
export function deptFromId(id: string): string {
  const prefix = id.split("-")[0];
  return DEPT_LABELS[prefix] ?? prefix;
}

export function statusTone(status: string): "signal" | "amber" | "critical" | "azure" | "dim" {
  switch (status) {
    case "Departed":
    case "Arrived":
    case "Landed":
      return "signal";
    case "Boarding":
    case "Scheduled":
      return "azure";
    case "Delayed":
      return "amber";
    case "Cancelled":
    case "Diverted":
      return "critical";
    default:
      return "dim";
  }
}
