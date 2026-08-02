import { Outlet, useLocation, useMatches } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { LiveTicker } from "./LiveTicker";
import { CommandPalette } from "./CommandPalette";
import { IncidentDrawer } from "./IncidentDrawer";

interface Handle { title?: string; subtitle?: string }

export function Layout() {
  const matches = useMatches();
  const last = matches[matches.length - 1];
  const handle = (last?.handle ?? {}) as Handle;
  const location = useLocation();

  return (
    <div className="h-screen w-screen flex bg-[var(--color-base)] ops-canvas">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:px-3 focus:py-2 focus:rounded-lg focus:bg-[var(--color-signal)] focus:text-black focus:text-[12px] focus:font-semibold"
      >
        Skip to main content
      </a>
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title={handle.title ?? "Overview"} subtitle={handle.subtitle} />
        <main id="main-content" className="flex-1 min-h-0 overflow-y-auto scrollbar-thin p-3 sm:p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
        <LiveTicker />
      </div>
      <CommandPalette />
      <IncidentDrawer />
    </div>
  );
}
