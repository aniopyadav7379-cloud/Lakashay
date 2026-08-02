import { useMemo } from "react";
import { Panel } from "../components/Panel";
import { Kpi } from "../components/Kpi";
import {
  flights, retail, maintenance, avg, sum, count,
} from "../lib/data";
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid,
  AreaChart, Area,
} from "recharts";
import { Wallet, TrendingUp, Percent, Gauge } from "lucide-react";

const DAY_ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function hourOf(iso: string) {
  const d = new Date(iso.replace(" ", "T"));
  return isNaN(d.getTime()) ? 0 : d.getHours();
}

export default function Analytics() {
  const totalRevenue = useMemo(() => sum(retail, (r) => r.price * (r.qty || 1)), []);
  const avgTicket = useMemo(() => avg(retail, (r) => r.price), []);
  const loyaltyPct = useMemo(() => Math.round((count(retail, (r) => r.loyalty) / retail.length) * 100), []);
  const avgDelay = useMemo(() => avg(flights, (f) => f.delayMin), []);

  const byAirline = useMemo(() => {
    const map = new Map<string, { total: number; onTime: number }>();
    for (const f of flights) {
      const e = map.get(f.airline) ?? { total: 0, onTime: 0 };
      e.total++;
      if (f.delayMin <= 15) e.onTime++;
      map.set(f.airline, e);
    }
    return Array.from(map.entries())
      .map(([name, v]) => ({ name, pct: Math.round((v.onTime / v.total) * 100), total: v.total }))
      .sort((a, b) => b.pct - a.pct);
  }, []);

  const byDay = useMemo(() => {
    const map = new Map<string, number[]>();
    for (const f of flights) {
      const arr = map.get(f.day) ?? [];
      arr.push(f.delayMin);
      map.set(f.day, arr);
    }
    return DAY_ORDER.map((d) => {
      const arr = map.get(d) ?? [];
      return { day: d, avgDelay: arr.length ? Math.round((arr.reduce((s, v) => s + v, 0) / arr.length) * 10) / 10 : 0 };
    });
  }, []);

  const regToType = useMemo(() => {
    const m = new Map<string, string>();
    for (const f of flights) m.set(f.reg, f.aircraft);
    return m;
  }, []);

  const byAircraftType = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of maintenance) {
      const type = regToType.get(m.aircraft) ?? "Unknown";
      map.set(type, (map.get(type) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [regToType]);

  const revenueByHour = useMemo(() => {
    const buckets = Array.from({ length: 24 }, (_, h) => ({ hour: h, revenue: 0 }));
    for (const r of retail) buckets[hourOf(r.time)].revenue += r.price * (r.qty || 1);
    return buckets;
  }, []);

  const topRoutes = useMemo(() => {
    const map = new Map<string, { count: number; delaySum: number }>();
    for (const f of flights) {
      const key = `${f.origin} → ${f.dest}`;
      const e = map.get(key) ?? { count: 0, delaySum: 0 };
      e.count++; e.delaySum += f.delayMin;
      map.set(key, e);
    }
    return Array.from(map.entries())
      .map(([route, v]) => ({ route, count: v.count, avgDelay: Math.round((v.delaySum / v.count) * 10) / 10 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Kpi label="Retail Revenue" value={totalRevenue} icon={Wallet} tone="signal" format={(n) => `₹${(n / 1000).toFixed(0)}K`} delta={`${retail.length} transactions`} />
        <Kpi label="Avg Basket Value" value={Math.round(avgTicket)} icon={TrendingUp} tone="azure" format={(n) => `₹${n}`} delta="Duty free average" />
        <Kpi label="Loyalty Share" value={loyaltyPct} suffix="%" icon={Percent} tone="violet" delta="Of retail transactions" />
        <Kpi label="Fleet Avg Delay" value={Math.round(avgDelay)} suffix="min" icon={Gauge} tone="amber" delta="Across all flights" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Panel title="On-Time Performance by Airline" className="col-span-2" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={byAirline} margin={{ left: -20 }}>
              <CartesianGrid vertical={false} stroke="#1a202c" />
              <XAxis dataKey="name" tick={{ fill: "#9aa5b8", fontSize: 9 }} axisLine={false} tickLine={false} interval={0} angle={-30} textAnchor="end" height={55} />
              <YAxis tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} formatter={(v) => [`${v}%`, "On-time"]} />
              <Bar dataKey="pct" radius={[4, 4, 0, 0]} fill="#4fe8c9" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Maintenance by Aircraft Type" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={byAircraftType} layout="vertical" margin={{ left: 6, right: 12 }}>
              <CartesianGrid horizontal={false} stroke="#1a202c" />
              <XAxis type="number" tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#9aa5b8", fontSize: 11 }} axisLine={false} tickLine={false} width={50} />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} fill="#fb6f7f" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Panel title="Average Delay by Day of Week" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={byDay} margin={{ left: -20 }}>
              <CartesianGrid vertical={false} stroke="#1a202c" />
              <XAxis dataKey="day" tick={{ fill: "#9aa5b8", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} unit="m" />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="avgDelay" radius={[4, 4, 0, 0]} fill="#f7b84b" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Retail Revenue — 24h" className="col-span-2" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={revenueByHour} margin={{ left: -10 }}>
              <defs>
                <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a58bf5" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#a58bf5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#1a202c" />
              <XAxis dataKey="hour" tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(h) => `${h}:00`} />
              <YAxis tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}K`} />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} formatter={(v) => [`₹${Number(v).toLocaleString()}`, "Revenue"]} labelFormatter={(h) => `${h}:00`} />
              <Area type="monotone" dataKey="revenue" stroke="#a58bf5" strokeWidth={2} fill="url(#revFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <Panel title="Top Routes — Volume &amp; Reliability" bodyClassName="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5">
          {topRoutes.map((r) => (
            <div key={r.route} className="flex items-center justify-between text-[12.5px] py-1.5 border-b border-[var(--color-hairline-soft)]">
              <span className="text-mono text-[var(--color-ink)]">{r.route}</span>
              <span className="flex items-center gap-3 text-mono text-[var(--color-ink-dim)]">
                <span>{r.count} flights</span>
                <span style={{ color: r.avgDelay > 20 ? "var(--color-amber)" : "var(--color-signal)" }}>{r.avgDelay}m avg</span>
              </span>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
