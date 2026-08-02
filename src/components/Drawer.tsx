import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

export function Drawer({ open, onClose, title, subtitle, children }: {
  open: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-[90]"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: 420 }} animate={{ x: 0 }} exit={{ x: 420 }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed right-0 top-0 bottom-0 w-[420px] max-w-[92vw] bg-[var(--color-base-raised)] border-l border-[var(--color-hairline)] z-[95] flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 h-14 border-b border-[var(--color-hairline-soft)] shrink-0">
              <div className="min-w-0">
                <h3 className="text-[14px] font-semibold text-[var(--color-ink)] truncate">{title}</h3>
                {subtitle && <p className="text-[11px] text-[var(--color-ink-faint)] truncate">{subtitle}</p>}
              </div>
              <button onClick={onClose} className="p-1.5 rounded-md hover:bg-white/5 text-[var(--color-ink-dim)] shrink-0">
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-thin p-5">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function DrawerRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-[var(--color-hairline-soft)] text-[12.5px]">
      <span className="text-[var(--color-ink-faint)]">{label}</span>
      <span className="text-[var(--color-ink)] font-medium text-mono">{value}</span>
    </div>
  );
}
