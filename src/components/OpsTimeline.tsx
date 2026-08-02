import { useMemo, useState } from "react";
import { flights } from "../lib/data";
import { useOpsStore } from "../store/useOpsStore";
import { livePhase } from "../lib/simulate";
import type { Flight } from "../lib/types";

function minutesOfDay(iso: string) {
  const d = new Date(iso.replace(" ", "T"));
  return d.getHours() * 60 + d.getMinutes();
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function OpsTimeline() {
  const tick = useOpsStore((s) => s.tick);
  const now = useOpsStore((s) => s.now);
  const [hover, setHover] = useState<Flight | null>(null);
  const nowMin = useMemo(() => {
    const d = new Date(now);
    return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
  }, [now]);

  const sample = useMemo(() => {
    // deterministic even spread across the day for legibility
    return flights.filter((_, i) => i % 6 === 0).slice(0, 140);
  }, []);

  return (
    <div className="relative">
      <div className="flex text-[9px] font-mono text-[var(--color-ink-faint)] mb-1.5 select-none">
        {HOURS.map((h) => (
          <div key={h} style={{ width: `${100 / 24}%` }} className="text-left">
            {String(h).padStart(2, "0")}
          </div>
        ))}
      </div>
      <div className="relative h-24 rounded-lg border border-[var(--color-hairline-soft)] bg-black/20 overflow-hidden">
        {HOURS.map((h) => (
          <div key={h} className="absolute top-0 bottom-0 border-l border-[var(--color-hairline-soft)]" style={{ left: `${(h / 24) * 100}%` }} />
        ))}
        {/* now sweep */}
        <div
          className="absolute top-0 bottom-0 w-px bg-[var(--color-signal)] shadow-[0_0_8px_var(--color-signal)] z-20"
          style={{ left: `${(nowMin / 1440) * 100}%` }}
        >
          <div className="absolute -top-1 -left-[3px] w-[7px] h-[7px] rounded-full bg-[var(--color-signal)]" />
        </div>

        {sample.map((f) => {
          const dep = minutesOfDay(f.schedDep);
          const left = (dep / 1440) * 100;
          const phase = livePhase(f, tick);
          const tone =
            phase === "Delayed" ? "var(--color-critical)" :
            phase === "Landed" ? "var(--color-signal-dim)" :
            phase === "En Route" || phase === "Approach" ? "var(--color-azure)" :
            f.delayMin > 15 ? "var(--color-amber)" : "var(--color-signal)";
          const row = (Math.abs(dep * 7 + dep) % 5);
          return (
            <div
              key={f.id}
              onMouseEnter={() => setHover(f)}
              onMouseLeave={() => setHover((h) => (h?.id === f.id ? null : h))}
              className="absolute w-1 rounded-full cursor-pointer transition-all hover:scale-150"
              style={{
                left: `${left}%`,
                top: `${8 + row * 16}%`,
                height: "8px",
                background: tone,
              }}
            />
          );
        })}
      </div>
      <div className="h-9 mt-1.5 text-[11px] font-mono text-[var(--color-ink-dim)] flex items-center">
        {hover ? (
          <span>
            <span className="text-[var(--color-ink)] font-medium">{hover.airline} {hover.id}</span>
            {"  ·  "}{hover.origin} → {hover.dest}{"  ·  "}Gate {hover.gate}{"  ·  "}
            <span style={{ color: hover.delayMin > 15 ? "var(--color-amber)" : "var(--color-signal)" }}>
              {hover.delayMin > 0 ? `+${hover.delayMin}m` : "On time"}
            </span>
          </span>
        ) : (
          <span className="text-[var(--color-ink-faint)]">Hover a mark to inspect · signal sweep shows current time position</span>
        )}
      </div>
    </div>
  );
}
