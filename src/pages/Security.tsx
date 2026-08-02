import { useMemo, useState } from "react";
import { Panel } from "../components/Panel";
import { type Column } from "../components/DataTable";
import { VirtualTable } from "../components/VirtualTable";
import { SearchInput, SelectFilter } from "../components/Toolbar";
import { StatusBadge } from "../components/StatusBadge";
import { security, avg, fmtTime } from "../lib/data";
import type { Screening } from "../lib/types";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, LineChart, Line } from "recharts";
import { ShieldCheck, Timer, ScanLine, ShieldAlert } from "lucide-react";

const LANES = Array.from({ length: 8 }, (_, i) => String(i + 1));

function hourOf(iso: string) {
  const d = new Date(iso.replace(" ", "T"));
  return isNaN(d.getTime()) ? 0 : d.getHours();
}

export default function Security() {
  const [q, setQ] = useState("");
  const [lane, setLane] = useState("");

  const filtered = useMemo(() => {
    return security.filter((s) => {
      if (lane && `Lane ${s.lane}` !== lane) return false;
      if (q) {
        const ql = q.toLowerCase();
        if (!s.id.toLowerCase().includes(ql) && !s.pnr.toLowerCase().includes(ql) && !s.flightId.toLowerCase().includes(ql)) return false;
      }
      return true;
    });
  }, [q, lane]);

  const laneLoad = useMemo(() => {
    const buckets = LANES.map((l) => ({ lane: `Lane ${l}`, count: 0 }));
    for (const s of security) buckets[s.lane - 1].count++;
    return buckets;
  }, []);

  const hourlyThroughput = useMemo(() => {
    const buckets = Array.from({ length: 24 }, (_, h) => ({ hour: h, count: 0 }));
    for (const s of security) buckets[hourOf(s.arrival)].count++;
    return buckets;
  }, []);

  const avgProcess = avg(security, (s) => s.processSec);
  const clearedPct = Math.round((security.filter((s) => s.result === "Clear").length / security.length) * 100);

  const columns: Column<Screening>[] = [
    { key: "id", header: "Screening ID", sortValue: (s) => s.id, render: (s) => <span className="text-mono">{s.id}</span> },
    { key: "pnr", header: "PNR", sortValue: (s) => s.pnr, render: (s) => <span className="text-mono">{s.pnr}</span> },
    { key: "flightId", header: "Flight", sortValue: (s) => s.flightId, render: (s) => <span className="text-mono">{s.flightId}</span> },
    { key: "lane", header: "Lane", align: "center", sortValue: (s) => s.lane, render: (s) => <span className="text-mono">L{s.lane}</span> },
    { key: "checkpoint", header: "Checkpoint", sortValue: (s) => s.checkpoint },
    { key: "arrival", header: "Arrival", sortValue: (s) => s.arrival, render: (s) => <span className="text-mono">{fmtTime(s.arrival)}</span> },
    { key: "processSec", header: "Process Time", align: "right", sortValue: (s) => s.processSec, render: (s) => <span className="text-mono">{s.processSec}s</span> },
    { key: "result", header: "Result", render: (s) => <StatusBadge status={s.result} small /> },
  ];

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <ShieldCheck size={16} className="text-[var(--color-signal)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Passengers Screened</div>
            <div className="text-mono text-xl font-semibold">{security.length.toLocaleString()}</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <Timer size={16} className="text-[var(--color-azure)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Avg Process Time</div>
            <div className="text-mono text-xl font-semibold">{avgProcess.toFixed(0)}s</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <ScanLine size={16} className="text-[var(--color-violet)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Active Lanes</div>
            <div className="text-mono text-xl font-semibold">{LANES.length}</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <ShieldAlert size={16} className="text-[var(--color-amber)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Cleared Rate</div>
            <div className="text-mono text-xl font-semibold">{clearedPct}%</div>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Panel title="Lane Load Distribution" className="col-span-1" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={laneLoad} layout="vertical" margin={{ left: 6, right: 12 }}>
              <CartesianGrid horizontal={false} stroke="#1a202c" />
              <XAxis type="number" tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="lane" tick={{ fill: "#9aa5b8", fontSize: 11 }} axisLine={false} tickLine={false} width={54} />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]} fill="#a58bf5" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Checkpoint Throughput — 24h" className="col-span-2" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={hourlyThroughput} margin={{ left: -20 }}>
              <CartesianGrid vertical={false} stroke="#1a202c" />
              <XAxis dataKey="hour" tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(h) => `${h}:00`} />
              <YAxis tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} labelFormatter={(h) => `${h}:00`} />
              <Line type="monotone" dataKey="count" stroke="#5fa8f5" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <Panel
        title="Screening Log"
        eyebrow={`${filtered.length.toLocaleString()} records`}
        actions={
          <div className="flex items-center gap-2">
            <SearchInput value={q} onChange={setQ} placeholder="Screening ID, PNR, flight…" />
            <SelectFilter value={lane} onChange={setLane} options={LANES.map((l) => `Lane ${l}`)} label="All lanes" />
          </div>
        }
        className="flex-1 min-h-0"
        bodyClassName="min-h-0"
      >
        <VirtualTable columns={columns} rows={filtered} rowKey={(s) => s.id} />
      </Panel>
    </div>
  );
}
