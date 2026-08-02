import { create } from "zustand";
import { maintenance } from "../lib/data";
import type { Maintenance } from "../lib/types";
import type { LiveAlert } from "../lib/simulate";
import {
  type Incident, type IncidentStatus, type IncidentEvent,
  nextStatus, priorityFromSeverity,
} from "../lib/incidents";

let seq = 0;
function eventId() {
  seq += 1;
  return `evt-${seq}`;
}

function logEvent(text: string, actor = "Ops Controller"): IncidentEvent {
  return { id: eventId(), time: Date.now(), actor, text };
}

function seedIncidents(): Record<string, Incident> {
  const critical = maintenance
    .filter((m) => m.grounded || m.aog || m.severity >= 4)
    .sort((a, b) => b.severity - a.severity)
    .slice(0, 24);

  const map: Record<string, Incident> = {};
  for (const m of critical) {
    const incident = buildFromMaintenance(m);
    map[incident.id] = incident;
  }
  return map;
}

function buildFromMaintenance(m: Maintenance): Incident {
  const now = Date.now();
  const status: IncidentStatus = m.aog || m.grounded ? "open" : "acknowledged";
  return {
    id: `inc-mtc-${m.id}`,
    title: `${m.aircraft} · ${m.issue}`,
    detail: `${m.type} report on ${m.component.toLowerCase()} — flight ${m.flightId}. ${m.grounded ? "Aircraft grounded pending clearance." : m.aog ? "Aircraft on ground (AOG)." : "Under routine engineering review."}`,
    category: "Engineering",
    status,
    priority: priorityFromSeverity(m.severity),
    assignee: m.engineer || null,
    createdAt: now,
    updatedAt: now,
    sourceType: "maintenance",
    sourceId: m.id,
    events: [
      logEvent(`Incident opened from engineering report ${m.id} (severity ${m.severity}/5).`, "System"),
      ...(m.engineer ? [logEvent(`Auto-assigned to ${m.engineer} based on work order.`, "System")] : []),
    ],
  };
}

interface IncidentState {
  incidents: Record<string, Incident>;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  getOrCreateFromMaintenance: (m: Maintenance) => string;
  createFromAlert: (alert: LiveAlert) => string;
  assign: (id: string, assignee: string) => void;
  setStatus: (id: string, status: IncidentStatus, note?: string) => void;
  advance: (id: string) => void;
  addNote: (id: string, text: string, actor?: string) => void;
}

export const useIncidentStore = create<IncidentState>((set, get) => ({
  incidents: seedIncidents(),
  activeId: null,
  setActiveId: (id) => set({ activeId: id }),

  getOrCreateFromMaintenance: (m) => {
    const id = `inc-mtc-${m.id}`;
    const existing = get().incidents[id];
    if (existing) return id;
    const incident = buildFromMaintenance(m);
    set((s) => ({ incidents: { ...s.incidents, [incident.id]: incident } }));
    return incident.id;
  },

  createFromAlert: (alert) => {
    const id = `inc-alert-${alert.id}`;
    const existing = get().incidents[id];
    if (existing) return id;
    const now = Date.now();
    const incident: Incident = {
      id,
      title: alert.title,
      detail: alert.detail,
      category: alert.tone === "critical" ? "Operations" : "Operations",
      status: "open",
      priority: alert.tone === "critical" ? "P1" : "P2",
      assignee: null,
      createdAt: now,
      updatedAt: now,
      sourceType: "alert",
      sourceId: alert.id,
      events: [logEvent("Incident raised from live operations alert.", "System")],
    };
    set((s) => ({ incidents: { ...s.incidents, [id]: incident } }));
    return id;
  },

  assign: (id, assignee) =>
    set((s) => {
      const inc = s.incidents[id];
      if (!inc) return s;
      return {
        incidents: {
          ...s.incidents,
          [id]: {
            ...inc,
            assignee,
            updatedAt: Date.now(),
            events: [...inc.events, logEvent(`Assigned to ${assignee}.`)],
          },
        },
      };
    }),

  setStatus: (id, status, note) =>
    set((s) => {
      const inc = s.incidents[id];
      if (!inc) return s;
      const label = status.replace("_", " ");
      return {
        incidents: {
          ...s.incidents,
          [id]: {
            ...inc,
            status,
            updatedAt: Date.now(),
            events: [
              ...inc.events,
              logEvent(note ? `Status changed to ${label} — ${note}` : `Status changed to ${label}.`),
            ],
          },
        },
      };
    }),

  advance: (id) => {
    const inc = get().incidents[id];
    if (!inc) return;
    const next = nextStatus(inc.status);
    if (next) get().setStatus(id, next);
  },

  addNote: (id, text, actor = "Ops Controller") =>
    set((s) => {
      const inc = s.incidents[id];
      if (!inc || !text.trim()) return s;
      return {
        incidents: {
          ...s.incidents,
          [id]: {
            ...inc,
            updatedAt: Date.now(),
            events: [...inc.events, logEvent(text.trim(), actor)],
          },
        },
      };
    }),
}));
