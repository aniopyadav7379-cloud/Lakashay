import { NavLink } from "react-router-dom";
import {
  LayoutGrid, PlaneTakeoff, DoorOpen, Users, Luggage, ShieldCheck,
  Wrench, UserCog, BarChart3, Radio, X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useOpsStore } from "../store/useOpsStore";

const NAV = [
  { to: "/", label: "Overview", icon: LayoutGrid, end: true },
  { to: "/flights", label: "Flights", icon: PlaneTakeoff },
  { to: "/gates", label: "Gates", icon: DoorOpen },
  { to: "/passengers", label: "Passengers", icon: Users },
  { to: "/baggage", label: "Baggage", icon: Luggage },
  { to: "/security", label: "Security", icon: ShieldCheck },
  { to: "/maintenance", label: "Maintenance", icon: Wrench },
  { to: "/staff", label: "Staff", icon: UserCog },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const [clock, setClock] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <div className="flex items-center gap-2 px-4 h-14 border-b border-[var(--color-hairline-soft)] shrink-0">
        <div className="relative w-7 h-7 rounded-md bg-gradient-to-br from-[var(--color-signal)] to-[var(--color-azure)] flex items-center justify-center">
          <Radio size={14} className="text-black/80" strokeWidth={2.5} />
        </div>
        <div className="leading-tight">
          <div className="font-display font-semibold text-[13px] tracking-wide text-[var(--color-ink)]">ATLAS</div>
          <div className="text-[9px] font-mono tracking-[0.14em] text-[var(--color-ink-faint)] uppercase">DEL OPS CTRL</div>
        </div>
      </div>

      <nav className="flex-1 py-3 px-2 flex flex-col gap-0.5 overflow-y-auto scrollbar-thin" aria-label="Primary">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12.5px] font-medium transition-colors relative ${
                isActive
                  ? "bg-white/[0.06] text-[var(--color-ink)]"
                  : "text-[var(--color-ink-dim)] hover:text-[var(--color-ink)] hover:bg-white/[0.03]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-[var(--color-signal)]" />
                )}
                <item.icon size={15} strokeWidth={2} className={isActive ? "text-[var(--color-signal)]" : ""} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-3 border-t border-[var(--color-hairline-soft)] shrink-0">
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-signal)] live-dot" />
          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-ink-faint)]">Simulation live</span>
        </div>
        <div className="text-mono text-[15px] text-[var(--color-ink)] font-medium">
          {clock.toLocaleTimeString("en-GB")}
        </div>
        <div className="text-[10px] text-[var(--color-ink-faint)] font-mono">
          {clock.toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "short" })}
        </div>
      </div>
    </>
  );
}

export function Sidebar() {
  const sidebarOpen = useOpsStore((s) => s.sidebarOpen);
  const setSidebarOpen = useOpsStore((s) => s.setSidebarOpen);

  return (
    <>
      {/* Desktop / large-viewport persistent sidebar */}
      <aside className="hidden lg:flex w-[196px] shrink-0 h-full flex-col border-r border-[var(--color-hairline-soft)] bg-[var(--color-base-raised)]">
        <SidebarContent />
      </aside>

      {/* Mobile / small-viewport off-canvas sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-[110] lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -220 }} animate={{ x: 0 }} exit={{ x: -220 }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              className="fixed left-0 top-0 bottom-0 w-[220px] max-w-[80vw] flex flex-col border-r border-[var(--color-hairline-soft)] bg-[var(--color-base-raised)] z-[120] lg:hidden"
            >
              <button
                onClick={() => setSidebarOpen(false)}
                aria-label="Close navigation menu"
                className="absolute right-2 top-2 p-1.5 rounded-md hover:bg-white/5 text-[var(--color-ink-dim)]"
              >
                <X size={16} />
              </button>
              <SidebarContent onNavigate={() => setSidebarOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
