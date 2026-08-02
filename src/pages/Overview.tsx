import { useMemo, Suspense, lazy } from "react";
import {
  PlaneTakeoff, TimerReset, AlertTriangle, Users2, Wallet, Siren,
} from "lucide-react";
import { Panel } from "../components/Panel";
import { Kpi } from "../components/Kpi";
import { OpsTimeline } from "../components/OpsTimeline";
import { DonutChart, LegendList } from "../components/DonutChart";
const Hero3D = lazy(() => import("../components/Hero3D").then((m) => ({ default: m.Hero3D })));
import {
  flights, security, passengers, retail, kpis, tally, topN,
} from "../lib/data";
import { useOpsStore } from "../store/useOpsStore";
import { useIncidentStore } from "../store/useIncidentStore";
import { livePhase } from "../lib/simulate";
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid,
  AreaChart, Area,
} from "recharts";

const PHASE_COLORS: Record<string, string> = {
  Scheduled: "#5fa8f5", Boarding: "#f7b84b", "Final Call": "#f7b84b",
  Departed: "#4fe8c9", "En Route": "#4fe8c9", Approach: "#a58bf5",
  Landed: "#2c8f7c", Delayed: "#fb6f7f",
};

function hourOf(iso: string) {
  const d = new Date(iso.replace(" ", "T"));
  return isNaN(d.getTime()) ? 0 : d.getHours();
}

export default function Overview() {
  const tick = useOpsStore((s) => s.tick);
  const alerts = useOpsStore((s) => s.alerts);
  const k = kpis();
  const incidents = useIncidentStore((s) => s.incidents);
  const createFromAlert = useIncidentStore((s) => s.createFromAlert);
  const setActiveId = useIncidentStore((s) => s.setActiveId);
  const openIncidentCount = useMemo(
    () => Object.values(incidents).filter((i) => i.status !== "resolved" && i.status !== "closed").length,
    [incidents]
  );

  const phaseDist = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const f of flights) {
      const p = livePhase(f, tick);
      counts[p] = (counts[p] || 0) + 1;
    }
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [tick]);

  const delayReasons = useMemo(() => {
    const rows = tally(flights.filter((f) => f.delayReason), (f) => f.delayReason as string);
    return topN(rows, 6);
  }, []);

  const paxByHour = useMemo(() => {
    const buckets = Array.from({ length: 24 }, (_, h) => ({ hour: h, count: 0 }));
    for (const p of passengers) buckets[hourOf(p.checkin)].count++;
    return buckets;
  }, []);

  const laneLoad = useMemo(() => {
    const buckets = Array.from({ length: 8 }, (_, i) => ({ lane: `L${i + 1}`, count: 0 }));
    for (const s of security) buckets[s.lane - 1].count++;
    return buckets;
  }, []);

  const topDest = useMemo(() => topN(tally(flights, (f) => f.dest), 6), []);

  return (
    <div className="flex flex-col gap-4">
      <Suspense fallback={<div className="w-full h-[220px] sm:h-[260px] rounded-2xl panel animate-pulse" />}>
        <Hero3D />
      </Suspense>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Kpi label="Total Flights" value={k.total} icon={PlaneTakeoff} tone="azure" delta="Today's schedule" />
        <Kpi label="On-Time Performance" value={k.onTimePct} suffix="%" icon={TimerReset} tone="signal" delta={`${k.onTime} on time`} />
        <Kpi label="Active Delays" value={k.delayed} icon={AlertTriangle} tone="amber" delta={`${k.activeAircraft} aircraft active`} />
        <Kpi label="Total Passengers" value={k.totalPax} icon={Users2} tone="violet" delta="Scheduled today" />
        <Kpi label="Retail Revenue" value={k.revenue} icon={Wallet} tone="signal" format={(n) => `₹${(n / 1000).toFixed(0)}K`} delta={`${retail.length} transactions`} />
        <Kpi label="Open Incidents" value={openIncidentCount} icon={Siren} tone={openIncidentCount > 0 ? "critical" : "signal"} delta={`${security.length} screened today`} />
      </div>

      <Panel eyebrow="Signature · Live" title="Operational Timeline — Next 24 Hours" bodyClassName="p-4">
        <OpsTimeline />
      </Panel>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Panel title="Live Fleet Status" bodyClassName="p-4 flex items-center gap-4">
          <div className="w-32 h-32 shrink-0">
            <DonutChart
              data={phaseDist}
              colors={phaseDist.map((d) => PHASE_COLORS[d.name] ?? "#5b6478")}
              centerValue={String(flights.length)}
              centerLabel="Flights"
            />
          </div>
          <div className="flex-1 min-w-0">
            <LegendList data={phaseDist} colors={phaseDist.map((d) => PHASE_COLORS[d.name] ?? "#5b6478")} />
          </div>
        </Panel>

        <Panel title="Delay Attribution" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={delayReasons} layout="vertical" margin={{ left: 6, right: 12 }}>
              <CartesianGrid horizontal={false} stroke="#1a202c" />
              <XAxis type="number" tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#9aa5b8", fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} fill="#f7b84b" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Top Destinations" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={topDest} margin={{ left: -20 }}>
              <CartesianGrid vertical={false} stroke="#1a202c" />
              <XAxis dataKey="name" tick={{ fill: "#9aa5b8", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="#5fa8f5" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Panel title="Passenger Flow — 24h" className="md:col-span-2" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={paxByHour} margin={{ left: -20 }}>
              <defs>
                <linearGradient id="paxFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4fe8c9" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#4fe8c9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#1a202c" />
              <XAxis dataKey="hour" tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(h) => `${h}:00`} />
              <YAxis tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} labelFormatter={(h) => `${h}:00`} />
              <Area type="monotone" dataKey="count" stroke="#4fe8c9" strokeWidth={2} fill="url(#paxFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Security Lane Load" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={laneLoad} margin={{ left: -20 }}>
              <CartesianGrid vertical={false} stroke="#1a202c" />
              <XAxis dataKey="lane" tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} fill="#a58bf5" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <Panel title="Live Incident & Alerts Feed" eyebrow="Critical and elevated alerts can be raised as tracked incidents" bodyClassName="p-2 max-h-64 overflow-y-auto scrollbar-thin">
        {alerts.slice(0, 8).map((a) => {
          const incidentId = `inc-alert-${a.id}`;
          const tracked = incidents[incidentId];
          const actionable = a.tone === "critical" || a.tone === "amber";
          return (
            <div key={a.id} className="flex items-start gap-3 px-3 py-2 rounded-lg hover:bg-white/[0.03]">
              <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: `var(--color-${a.tone})` }} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] text-[var(--color-ink)] font-medium truncate">{a.title}</span>
                  <span className="text-[10px] font-mono text-[var(--color-ink-faint)] shrink-0">{new Date(a.time).toLocaleTimeString("en-GB")}</span>
                </div>
                <p className="text-[11.5px] text-[var(--color-ink-faint)]">{a.detail}</p>
              </div>
              {actionable && (
                <button
                  onClick={() => {
                    const id = tracked ? incidentId : createFromAlert(a);
                    setActiveId(id);
                  }}
                  className="shrink-0 text-[10px] font-mono px-2 py-1 rounded-md border border-[var(--color-hairline)] text-[var(--color-ink-faint)] hover:text-[var(--color-ink)] hover:border-[var(--color-signal-dim)] transition-colors"
                >
                  {tracked ? "View incident" : "Raise incident"}
                </button>
              )}
            </div>
          );
        })}
      </Panel>
    </div>
  );
}
