import { useMemo, useState } from "react";
import { Panel } from "../components/Panel";
import { SearchInput } from "../components/Toolbar";
import { StatusBadge } from "../components/StatusBadge";
import { flights } from "../lib/data";
import { useOpsStore } from "../store/useOpsStore";
import { livePhase, liveGate, hashStr } from "../lib/simulate";
import { DoorOpen } from "lucide-react";

const ALL_GATES = Array.from({ length: 36 }, (_, i) => `B${i + 1}`);

export default function Gates() {
  const [q, setQ] = useState("");
  const tick = useOpsStore((s) => s.tick);

  const assignment = useMemo(() => {
    const map = new Map<string, typeof flights[number][]>();
    for (const g of ALL_GATES) map.set(g, []);
    for (const f of flights) {
      const g = liveGate(f, tick);
      const list = map.get(g);
      if (list) list.push(f);
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  const gates = ALL_GATES.filter((g) => g.toLowerCase().includes(q.toLowerCase()));
  const occupied = ALL_GATES.filter((g) => (assignment.get(g)?.length ?? 0) > 0).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Panel bodyClassName="p-4">
          <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Total Gates</div>
          <div className="text-mono text-2xl font-semibold mt-1">{ALL_GATES.length}</div>
        </Panel>
        <Panel bodyClassName="p-4">
          <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Occupied Now</div>
          <div className="text-mono text-2xl font-semibold mt-1 text-[var(--color-amber)]">{occupied}</div>
        </Panel>
        <Panel bodyClassName="p-4">
          <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Available</div>
          <div className="text-mono text-2xl font-semibold mt-1 text-[var(--color-signal)]">{ALL_GATES.length - occupied}</div>
        </Panel>
        <Panel bodyClassName="p-4">
          <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Utilization</div>
          <div className="text-mono text-2xl font-semibold mt-1">{Math.round((occupied / ALL_GATES.length) * 100)}%</div>
        </Panel>
      </div>

      <Panel title="Gate Board" actions={<SearchInput value={q} onChange={setQ} placeholder="Jump to gate…" />}>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 p-4">
          {gates.map((g) => {
            const list = assignment.get(g) ?? [];
            const flight = list[hashStr(g + tick) % Math.max(1, list.length)];
            const occ = list.length > 0;
            return (
              <div
                key={g}
                className={`rounded-xl border p-3 flex flex-col gap-2 min-h-[104px] transition-colors ${occ ? "border-[var(--color-amber)]/30 bg-[var(--color-amber)]/[0.04]" : "border-[var(--color-hairline-soft)] bg-black/15"}`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[12px] font-mono font-semibold text-[var(--color-ink)]">
                    <DoorOpen size={12} className={occ ? "text-[var(--color-amber)]" : "text-[var(--color-ink-faint)]"} />
                    {g}
                  </span>
                  <span className={`w-1.5 h-1.5 rounded-full ${occ ? "bg-[var(--color-amber)]" : "bg-[var(--color-signal)]"}`} />
                </div>
                {flight ? (
                  <>
                    <div className="text-[12px] text-[var(--color-ink)] font-medium truncate">{flight.airline}</div>
                    <div className="text-[11px] text-mono text-[var(--color-ink-faint)]">{flight.id} · {flight.dest}</div>
                    <StatusBadge status={livePhase(flight, tick)} small />
                  </>
                ) : (
                  <span className="text-[11px] text-[var(--color-ink-faint)] mt-auto">Available</span>
                )}
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
