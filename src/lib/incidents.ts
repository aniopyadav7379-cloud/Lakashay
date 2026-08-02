export type IncidentStatus = "open" | "acknowledged" | "in_progress" | "resolved" | "closed";
export type IncidentPriority = "P1" | "P2" | "P3" | "P4";

export interface IncidentEvent {
  id: string;
  time: number;
  actor: string;
  text: string;
}

export interface Incident {
  id: string;
  title: string;
  detail: string;
  category: "Engineering" | "Operations" | "Security" | "Baggage" | "Staffing";
  status: IncidentStatus;
  priority: IncidentPriority;
  assignee: string | null;
  createdAt: number;
  updatedAt: number;
  sourceType: "maintenance" | "alert" | "manual";
  sourceId: string;
  events: IncidentEvent[];
}

export const STATUS_FLOW: IncidentStatus[] = ["open", "acknowledged", "in_progress", "resolved", "closed"];

export const STATUS_LABEL: Record<IncidentStatus, string> = {
  open: "Open",
  acknowledged: "Acknowledged",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

export const STATUS_TONE: Record<IncidentStatus, string> = {
  open: "critical",
  acknowledged: "amber",
  in_progress: "azure",
  resolved: "signal",
  closed: "dim",
};

export const PRIORITY_TONE: Record<IncidentPriority, string> = {
  P1: "critical",
  P2: "amber",
  P3: "azure",
  P4: "dim",
};

export function nextStatus(status: IncidentStatus): IncidentStatus | null {
  const idx = STATUS_FLOW.indexOf(status);
  if (idx === -1 || idx === STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
}

export function priorityFromSeverity(severity: number): IncidentPriority {
  if (severity >= 5) return "P1";
  if (severity >= 4) return "P2";
  if (severity >= 2) return "P3";
  return "P4";
}
