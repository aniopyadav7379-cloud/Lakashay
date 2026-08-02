import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export function DonutChart({
  data, colors, centerLabel, centerValue,
}: {
  data: { name: string; value: number }[];
  colors: string[];
  centerLabel?: string;
  centerValue?: string;
}) {
  return (
    <div className="relative w-full h-full min-h-[140px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data} dataKey="value" nameKey="name"
            innerRadius="68%" outerRadius="92%" paddingAngle={2} stroke="none"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={colors[i % colors.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }}
            itemStyle={{ color: "#e8ecf4" }}
            labelStyle={{ color: "#9aa5b8" }}
          />
        </PieChart>
      </ResponsiveContainer>
      {centerValue && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-mono text-lg font-semibold text-[var(--color-ink)]">{centerValue}</span>
          {centerLabel && <span className="text-[9px] text-[var(--color-ink-faint)] uppercase tracking-wider">{centerLabel}</span>}
        </div>
      )}
    </div>
  );
}

export function LegendList({ data, colors }: { data: { name: string; value: number }[]; colors: string[] }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <div className="flex flex-col gap-1.5 text-[11.5px]">
      {data.map((d, i) => (
        <div key={d.name} className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[var(--color-ink-dim)] truncate">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: colors[i % colors.length] }} />
            {d.name}
          </span>
          <span className="text-mono text-[var(--color-ink)] shrink-0">{Math.round((d.value / total) * 100)}%</span>
        </div>
      ))}
    </div>
  );
}
