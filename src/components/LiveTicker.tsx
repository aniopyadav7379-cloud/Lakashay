import { useOpsStore } from "../store/useOpsStore";

export function LiveTicker() {
  const alerts = useOpsStore((s) => s.alerts).slice(0, 8);

  return (
    <div className="h-8 shrink-0 border-t border-[var(--color-hairline-soft)] bg-[var(--color-base-raised)] flex items-center px-4 gap-3 overflow-hidden">
      <span className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[var(--color-signal)] shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-signal)] live-dot" />
        Live Feed
      </span>
      <div className="flex items-center gap-5 overflow-hidden text-[11px] text-[var(--color-ink-faint)] font-mono whitespace-nowrap">
        {alerts.map((a, i) => (
          <span key={a.id} className="flex items-center gap-2 shrink-0">
            <span style={{ color: `var(--color-${a.tone})` }}>{new Date(a.time).toLocaleTimeString("en-GB")}</span>
            <span className="text-[var(--color-ink-dim)]">{a.title}</span>
            {i < alerts.length - 1 && <span className="text-[var(--color-hairline)]">•</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
