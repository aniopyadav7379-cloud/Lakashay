const TONES: Record<string, string> = {
  Scheduled: "azure", Boarding: "amber", "Final Call": "amber",
  Departed: "signal", "En Route": "azure", Approach: "azure",
  Landed: "signal", Delayed: "critical", Cancelled: "critical",
  "On Time": "signal", Clear: "signal", Moderate: "amber",
};

export function StatusBadge({ status, small = false }: { status: string; small?: boolean }) {
  const tone = TONES[status] ?? "dim";
  const color = tone === "dim" ? "var(--color-ink-dim)" : `var(--color-${tone})`;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-mono ${small ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-1 text-[11px]"}`}
      style={{
        color,
        borderColor: `color-mix(in srgb, ${color} 35%, transparent)`,
        background: `color-mix(in srgb, ${color} 12%, transparent)`,
      }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
      {status}
    </span>
  );
}
