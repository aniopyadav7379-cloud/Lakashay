import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { PlaneTakeoff, Users, DoorOpen, Wrench, CornerDownLeft } from "lucide-react";
import { useOpsStore } from "../store/useOpsStore";
import { flights, passengers, maintenance } from "../lib/data";

interface Hit {
  id: string; type: "flight" | "passenger" | "gate" | "maintenance";
  title: string; subtitle: string; to: string;
}

const GATES = Array.from(new Set(flights.map((f) => f.gate))).sort();

export function CommandPalette() {
  const open = useOpsStore((s) => s.paletteOpen);
  const setOpen = useOpsStore((s) => s.setPaletteOpen);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) {
      setQ(""); setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const hits = useMemo<Hit[]>(() => {
    if (q.trim().length < 1) {
      return [
        ...flights.slice(0, 3).map((f) => ({
          id: f.id, type: "flight" as const, title: `${f.airline} ${f.id}`,
          subtitle: `${f.origin} → ${f.dest} · Gate ${f.gate}`, to: `/flights?q=${f.id}`,
        })),
      ];
    }
    const query = q.toLowerCase();
    const out: Hit[] = [];
    for (const f of flights) {
      if (out.length >= 6) break;
      if (f.id.toLowerCase().includes(query) || f.airline.toLowerCase().includes(query) || f.dest.toLowerCase().includes(query)) {
        out.push({ id: f.id, type: "flight", title: `${f.airline} ${f.id}`, subtitle: `${f.origin} → ${f.dest} · Gate ${f.gate} · ${f.delayMin}m delay`, to: `/flights?q=${f.id}` });
      }
    }
    let pcount = 0;
    for (const p of passengers) {
      if (pcount >= 5) break;
      if (p.name.toLowerCase().includes(query) || p.pnr.toLowerCase().includes(query)) {
        out.push({ id: p.pnr, type: "passenger", title: p.name, subtitle: `PNR ${p.pnr} · ${p.flightId} · Seat ${p.seat}`, to: `/passengers?q=${p.pnr}` });
        pcount++;
      }
    }
    for (const g of GATES) {
      if (g.toLowerCase().includes(query)) {
        out.push({ id: g, type: "gate", title: `Gate ${g}`, subtitle: "View gate schedule", to: `/gates?q=${g}` });
      }
    }
    let mcount = 0;
    for (const m of maintenance) {
      if (mcount >= 3) break;
      if (m.aircraft.toLowerCase().includes(query) || m.id.toLowerCase().includes(query)) {
        out.push({ id: m.id, type: "maintenance", title: m.aircraft, subtitle: `${m.issue} · WO ${m.id}`, to: `/maintenance?q=${m.aircraft}` });
        mcount++;
      }
    }
    return out.slice(0, 9);
  }, [q]);

  useEffect(() => setActive(0), [q]);

  function go(hit: Hit) {
    navigate(hit.to);
    setOpen(false);
  }

  const ICONS = { flight: PlaneTakeoff, passenger: Users, gate: DoorOpen, maintenance: Wrench };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[14vh] px-4"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg panel overflow-hidden"
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--color-hairline-soft)]">
              <span className="text-[var(--color-signal)] text-mono text-xs">⌘K</span>
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(hits.length - 1, a + 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
                  if (e.key === "Enter" && hits[active]) go(hits[active]);
                }}
                placeholder="Search flight number, passenger, gate, tail number…"
                className="flex-1 bg-transparent outline-none text-[13px] text-[var(--color-ink)] placeholder:text-[var(--color-ink-faint)]"
              />
            </div>
            <div className="max-h-80 overflow-y-auto scrollbar-thin py-1.5">
              {hits.length === 0 && (
                <div className="px-4 py-8 text-center text-[12px] text-[var(--color-ink-faint)]">No matches found</div>
              )}
              {hits.map((h, i) => {
                const Icon = ICONS[h.type];
                return (
                  <button
                    key={`${h.type}-${h.id}`}
                    onClick={() => go(h)}
                    onMouseEnter={() => setActive(i)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${i === active ? "bg-white/[0.06]" : ""}`}
                  >
                    <span className="w-7 h-7 rounded-md bg-black/30 border border-[var(--color-hairline)] flex items-center justify-center shrink-0">
                      <Icon size={13} className="text-[var(--color-ink-dim)]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <div className="text-[12.5px] text-[var(--color-ink)] font-medium truncate">{h.title}</div>
                      <div className="text-[11px] text-[var(--color-ink-faint)] truncate">{h.subtitle}</div>
                    </span>
                    {i === active && <CornerDownLeft size={12} className="text-[var(--color-ink-faint)] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
