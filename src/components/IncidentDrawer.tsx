import { useMemo, useState } from "react";
import { Check, ChevronRight, UserCog2, Clock } from "lucide-react";
import { Drawer } from "./Drawer";
import { useIncidentStore } from "../store/useIncidentStore";
import { maintenance } from "../lib/data";
import {
  STATUS_FLOW, STATUS_LABEL, STATUS_TONE, PRIORITY_TONE, nextStatus,
} from "../lib/incidents";

const ENGINEERS = Array.from(new Set(maintenance.map((m) => m.engineer))).filter(Boolean).sort();

export function IncidentDrawer() {
  const activeId = useIncidentStore((s) => s.activeId);
  const setActiveId = useIncidentStore((s) => s.setActiveId);
  const incident = useIncidentStore((s) => (activeId ? s.incidents[activeId] : null));
  const setStatus = useIncidentStore((s) => s.setStatus);
  const assign = useIncidentStore((s) => s.assign);
  const addNote = useIncidentStore((s) => s.addNote);
  const [note, setNote] = useState("");

  const statusIdx = incident ? STATUS_FLOW.indexOf(incident.status) : -1;
  const upcoming = incident ? nextStatus(incident.status) : null;

  const sortedEvents = useMemo(
    () => (incident ? [...incident.events].sort((a, b) => b.time - a.time) : []),
    [incident]
  );

  if (!incident) {
    return (
      <Drawer open={false} onClose={() => setActiveId(null)} title="">
        {null}
      </Drawer>
    );
  }

  const tone = (t: string) => `var(--color-${t})`;

  return (
    <Drawer
      open={!!activeId}
      onClose={() => setActiveId(null)}
      title={incident.title}
      subtitle={`${incident.category} · ${incident.sourceType === "maintenance" ? "Engineering work order" : "Operations alert"} · ${incident.sourceId}`}
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono font-semibold"
            style={{
              color: tone(PRIORITY_TONE[incident.priority]),
              borderColor: `color-mix(in srgb, ${tone(PRIORITY_TONE[incident.priority])} 40%, transparent)`,
              background: `color-mix(in srgb, ${tone(PRIORITY_TONE[incident.priority])} 12%, transparent)`,
            }}
          >
            {incident.priority}
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono"
            style={{
              color: tone(STATUS_TONE[incident.status]),
              borderColor: `color-mix(in srgb, ${tone(STATUS_TONE[incident.status])} 40%, transparent)`,
              background: `color-mix(in srgb, ${tone(STATUS_TONE[incident.status])} 12%, transparent)`,
            }}
          >
            {STATUS_LABEL[incident.status]}
          </span>
        </div>

        <p className="text-[12.5px] leading-relaxed text-[var(--color-ink-dim)]">{incident.detail}</p>

        {/* Status workflow stepper */}
        <div>
          <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)] mb-2">
            Resolution workflow
          </div>
          <div className="flex items-center gap-1">
            {STATUS_FLOW.map((s, i) => {
              const done = i <= statusIdx;
              const isLast = i === STATUS_FLOW.length - 1;
              return (
                <div key={s} className="flex items-center flex-1 last:flex-none">
                  <button
                    onClick={() => setStatus(incident.id, s)}
                    title={STATUS_LABEL[s]}
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                      done
                        ? "bg-[var(--color-signal)] border-[var(--color-signal)] text-black"
                        : "border-[var(--color-hairline)] text-[var(--color-ink-faint)] hover:border-[var(--color-signal-dim)]"
                    }`}
                  >
                    {done ? <Check size={12} strokeWidth={3} /> : <span className="text-[9px] font-mono">{i + 1}</span>}
                  </button>
                  {!isLast && (
                    <span className={`flex-1 h-[2px] mx-1 rounded ${done && i < statusIdx ? "bg-[var(--color-signal)]" : "bg-[var(--color-hairline-soft)]"}`} />
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-1.5">
            {STATUS_FLOW.map((s) => (
              <span key={s} className="text-[9px] font-mono text-[var(--color-ink-faint)] w-6 text-center -ml-2 first:ml-0">
                {STATUS_LABEL[s].split(" ")[0]}
              </span>
            ))}
          </div>
          {upcoming && (
            <button
              onClick={() => setStatus(incident.id, upcoming)}
              className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--color-signal)] text-black text-[12px] font-semibold hover:opacity-90 transition-opacity"
            >
              Advance to {STATUS_LABEL[upcoming]}
              <ChevronRight size={13} />
            </button>
          )}
        </div>

        {/* Assignment */}
        <div>
          <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)] mb-2 flex items-center gap-1.5">
            <UserCog2 size={11} /> Assigned engineer
          </div>
          <select
            value={incident.assignee ?? ""}
            onChange={(e) => assign(incident.id, e.target.value)}
            className="w-full text-[12.5px] rounded-md bg-black/25 border border-[var(--color-hairline)] text-[var(--color-ink)] px-2.5 py-2 outline-none focus:border-[var(--color-signal-dim)]"
          >
            <option value="" disabled>Select an engineer…</option>
            {ENGINEERS.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </div>

        {/* Notes / timeline */}
        <div>
          <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)] mb-2 flex items-center gap-1.5">
            <Clock size={11} /> Activity timeline
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (note.trim()) {
                addNote(incident.id, note);
                setNote("");
              }
            }}
            className="flex items-center gap-2 mb-3"
          >
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note or update…"
              className="flex-1 text-[12px] rounded-md bg-black/25 border border-[var(--color-hairline)] text-[var(--color-ink)] placeholder:text-[var(--color-ink-faint)] px-2.5 py-1.5 outline-none focus:border-[var(--color-signal-dim)]"
            />
            <button
              type="submit"
              disabled={!note.trim()}
              className="text-[12px] font-medium px-3 py-1.5 rounded-md bg-white/[0.06] text-[var(--color-ink)] hover:bg-white/[0.1] disabled:opacity-30 transition-colors"
            >
              Add
            </button>
          </form>
          <div className="flex flex-col gap-2.5 max-h-64 overflow-y-auto scrollbar-thin pr-1">
            {sortedEvents.map((ev) => (
              <div key={ev.id} className="flex gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-hairline)] mt-1.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11.5px] text-[var(--color-ink)] font-medium">{ev.actor}</span>
                    <span className="text-[10px] font-mono text-[var(--color-ink-faint)] shrink-0">
                      {new Date(ev.time).toLocaleTimeString("en-GB")}
                    </span>
                  </div>
                  <p className="text-[12px] text-[var(--color-ink-dim)]">{ev.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Drawer>
  );
}
