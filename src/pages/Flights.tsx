import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Panel } from "../components/Panel";
import { DataTable, type Column } from "../components/DataTable";
import { SearchInput, SelectFilter } from "../components/Toolbar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer, DrawerRow } from "../components/Drawer";
import {
  flights, AIRLINES, passengersByFlight, baggageByFlight, gateEventsByFlight,
  maintenanceByFlight, fmtTime, fmtDate,
} from "../lib/data";
import type { Flight } from "../lib/types";
import { useOpsStore } from "../store/useOpsStore";
import { livePhase, liveGate } from "../lib/simulate";
import { PlaneTakeoff } from "lucide-react";

export default function Flights() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [airline, setAirline] = useState("");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState<Flight | null>(null);
  const tick = useOpsStore((s) => s.tick);

  const filtered = useMemo(() => {
    return flights.filter((f) => {
      if (airline && f.airline !== airline) return false;
      if (category && f.category !== category) return false;
      if (q) {
        const ql = q.toLowerCase();
        if (!f.id.toLowerCase().includes(ql) && !f.dest.toLowerCase().includes(ql) && !f.airline.toLowerCase().includes(ql)) return false;
      }
      return true;
    });
  }, [q, airline, category]);

  const columns: Column<Flight>[] = [
    { key: "id", header: "Flight", sortValue: (f) => f.id, render: (f) => (
      <span className="font-medium text-mono text-[var(--color-ink)]">{f.id}</span>
    ) },
    { key: "airline", header: "Airline", sortValue: (f) => f.airline },
    { key: "route", header: "Route", sortValue: (f) => f.dest, render: (f) => (
      <span className="text-mono">{f.origin} <span className="text-[var(--color-ink-faint)]">→</span> {f.dest}</span>
    ) },
    { key: "aircraft", header: "Aircraft", sortValue: (f) => f.aircraft },
    { key: "gate", header: "Gate", sortValue: (f) => f.gate, render: (f) => <span className="text-mono">{liveGate(f, tick)}</span> },
    { key: "dep", header: "Sched. Dep", sortValue: (f) => f.schedDep, render: (f) => <span className="text-mono">{fmtTime(f.schedDep)}</span> },
    { key: "delay", header: "Delay", align: "right", sortValue: (f) => f.delayMin, render: (f) => (
      <span className="text-mono" style={{ color: f.delayMin > 60 ? "var(--color-critical)" : f.delayMin > 15 ? "var(--color-amber)" : "var(--color-signal)" }}>
        {f.delayMin > 0 ? `+${f.delayMin}m` : "On time"}
      </span>
    ) },
    { key: "load", header: "Load", align: "right", sortValue: (f) => f.loadFactor, render: (f) => <span className="text-mono">{f.loadFactor}%</span> },
    { key: "status", header: "Live Status", render: (f) => <StatusBadge status={livePhase(f, tick)} small /> },
  ];

  const p = selected ? passengersByFlight.get(selected.id) ?? [] : [];
  const b = selected ? baggageByFlight.get(selected.id) ?? [] : [];
  const ge = selected ? gateEventsByFlight.get(selected.id) ?? [] : [];
  const mt = selected ? maintenanceByFlight.get(selected.id) ?? [] : [];

  return (
    <div className="flex flex-col gap-4 h-full">
      <Panel
        title="Flight Board"
        eyebrow={`${filtered.length} of ${flights.length} flights`}
        actions={
          <div className="flex items-center gap-2">
            <SearchInput value={q} onChange={setQ} placeholder="Flight, airline, destination…" />
            <SelectFilter value={airline} onChange={setAirline} options={AIRLINES} label="All airlines" />
            <SelectFilter value={category} onChange={setCategory} options={["Domestic", "Long-Haul Intl"]} label="All categories" />
          </div>
        }
        className="flex-1 min-h-0"
        bodyClassName="min-h-0"
      >
        <DataTable columns={columns} rows={filtered} rowKey={(f) => f.id} onRowClick={setSelected} pageSize={13} />
      </Panel>

      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.airline} ${selected.id}` : ""}
        subtitle={selected ? `${selected.origin} → ${selected.dest} · ${fmtDate(selected.schedDep)}` : ""}
      >
        {selected && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-black/20 border border-[var(--color-hairline-soft)]">
              <div className="w-10 h-10 rounded-lg bg-[var(--color-signal)]/10 flex items-center justify-center">
                <PlaneTakeoff size={18} className="text-[var(--color-signal)]" />
              </div>
              <div>
                <StatusBadge status={livePhase(selected, tick)} />
                <div className="text-[11px] text-[var(--color-ink-faint)] mt-1">Gate {liveGate(selected, tick)} · {selected.aircraft} · {selected.reg}</div>
              </div>
            </div>

            <div>
              <h4 className="text-[11px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)] mb-1.5">Schedule</h4>
              <DrawerRow label="Scheduled departure" value={fmtTime(selected.schedDep)} />
              <DrawerRow label="Actual departure" value={fmtTime(selected.actDep)} />
              <DrawerRow label="Scheduled arrival" value={fmtTime(selected.schedArr)} />
              <DrawerRow label="Delay" value={`${selected.delayMin}m${selected.delayReason ? ` (${selected.delayReason})` : ""}`} />
            </div>

            <div>
              <h4 className="text-[11px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)] mb-1.5">Operations</h4>
              <DrawerRow label="Capacity / Boarded" value={`${selected.boarded} / ${selected.cap}`} />
              <DrawerRow label="Load factor" value={`${selected.loadFactor}%`} />
              <DrawerRow label="Passengers linked" value={p.length} />
              <DrawerRow label="Baggage items" value={b.length} />
              <DrawerRow label="Gate events" value={ge.length} />
            </div>

            {mt.length > 0 && (
              <div>
                <h4 className="text-[11px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)] mb-1.5">Engineering Notes</h4>
                {mt.map((m) => (
                  <div key={m.id} className="text-[12px] text-[var(--color-ink-dim)] py-1.5 border-b border-[var(--color-hairline-soft)]">
                    <span className="text-[var(--color-ink)]">{m.issue}</span> — {m.component}, assigned to {m.engineer}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
