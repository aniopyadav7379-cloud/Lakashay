import { Search, Bell, CloudSun, Command, Menu } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useOpsStore } from "../store/useOpsStore";
import { ThemeToggle } from "./ThemeToggle";

export function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const setPaletteOpen = useOpsStore((s) => s.setPaletteOpen);
  const setSidebarOpen = useOpsStore((s) => s.setSidebarOpen);
  const alerts = useOpsStore((s) => s.alerts);
  const [showAlerts, setShowAlerts] = useState(false);

  return (
    <header className="h-14 shrink-0 border-b border-[var(--color-hairline-soft)] flex items-center justify-between px-3 sm:px-5 gap-3 bg-[var(--color-base-raised)]/70 backdrop-blur">
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 rounded-lg text-[var(--color-ink-dim)] hover:bg-white/5 shrink-0"
        >
          <Menu size={18} />
        </button>
        <div className="min-w-0">
          <h1 className="font-display text-[15px] font-semibold text-[var(--color-ink)] leading-tight truncate">{title}</h1>
          {subtitle && <p className="text-[11px] text-[var(--color-ink-faint)] truncate hidden sm:block">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          onClick={() => setPaletteOpen(true)}
          aria-label="Open command search"
          className="hidden sm:flex items-center gap-2 pl-3 pr-2.5 py-1.5 rounded-lg bg-black/25 border border-[var(--color-hairline)] text-[var(--color-ink-faint)] hover:border-[var(--color-signal-dim)] hover:text-[var(--color-ink-dim)] transition-colors"
        >
          <Search size={13} />
          <span className="text-[12px] hidden xl:inline">Search flights, gates, passengers…</span>
          <span className="text-[12px] xl:hidden">Search</span>
          <span className="ml-3 flex items-center gap-0.5 text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--color-hairline)] text-[var(--color-ink-faint)]">
            <Command size={9} />K
          </span>
        </button>
        <button
          onClick={() => setPaletteOpen(true)}
          aria-label="Open command search"
          className="sm:hidden p-2 rounded-lg border border-[var(--color-hairline)] text-[var(--color-ink-dim)]"
        >
          <Search size={14} />
        </button>

        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--color-hairline)] text-[var(--color-ink-dim)]">
          <CloudSun size={14} className="text-[var(--color-amber)]" />
          <span className="text-[12px] text-mono">28°C</span>
          <span className="text-[10px] text-[var(--color-ink-faint)]">DEL</span>
        </div>

        <ThemeToggle />

        <div className="relative">
          <button
            onClick={() => setShowAlerts((v) => !v)}
            className="relative p-2 rounded-lg border border-[var(--color-hairline)] text-[var(--color-ink-dim)] hover:text-[var(--color-ink)] transition-colors"
          >
            <Bell size={14} />
            {alerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[var(--color-critical)] text-[9px] font-mono flex items-center justify-center text-black font-semibold">
                {Math.min(9, alerts.length)}
              </span>
            )}
          </button>
          <AnimatePresence>
            {showAlerts && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-11 w-80 max-h-96 overflow-y-auto scrollbar-thin panel z-50 p-2"
              >
                <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)] px-2 py-1.5">
                  Live Alerts
                </div>
                {alerts.slice(0, 12).map((a) => (
                  <div key={a.id} className="px-2 py-2 rounded-lg hover:bg-white/[0.03]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: `var(--color-${a.tone})` }} />
                      <span className="text-[12px] text-[var(--color-ink)] font-medium truncate">{a.title}</span>
                    </div>
                    <p className="text-[11px] text-[var(--color-ink-faint)] mt-0.5 ml-3">{a.detail}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-2 pl-3 border-l border-[var(--color-hairline-soft)]">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[var(--color-violet)] to-[var(--color-azure)] flex items-center justify-center text-[11px] font-semibold text-black">
            OC
          </div>
          <div className="hidden lg:block leading-tight">
            <div className="text-[12px] font-medium text-[var(--color-ink)]">Ops Controller</div>
            <div className="text-[10px] text-[var(--color-ink-faint)]">Duty Officer</div>
          </div>
        </div>
      </div>
    </header>
  );
}
