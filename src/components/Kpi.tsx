import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

export function Kpi({
  label, value, suffix = "", delta, icon: Icon, tone = "signal", format,
}: {
  label: string;
  value: number;
  suffix?: string;
  delta?: string;
  icon: LucideIcon;
  tone?: "signal" | "amber" | "critical" | "azure" | "violet";
  format?: (n: number) => string;
}) {
  const [display, setDisplay] = useState(0);
  const raf = useRef<number | undefined>(undefined);

  useEffect(() => {
    const start = performance.now();
    const from = display;
    const dur = 900;
    function step(t: number) {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (p < 1) raf.current = requestAnimationFrame(step);
    }
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const toneColor = `var(--color-${tone})`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="panel px-4 py-3.5 flex flex-col gap-2 min-w-0"
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] tracking-[0.12em] uppercase text-[var(--color-ink-faint)] font-mono truncate">
          {label}
        </span>
        <Icon size={14} style={{ color: toneColor }} strokeWidth={2} />
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-mono text-2xl font-semibold text-[var(--color-ink)]">
          {format ? format(display) : display.toLocaleString()}
        </span>
        {suffix && <span className="text-xs text-[var(--color-ink-dim)]">{suffix}</span>}
      </div>
      {delta && (
        <span className="text-[11px] font-mono" style={{ color: toneColor }}>
          {delta}
        </span>
      )}
    </motion.div>
  );
}
