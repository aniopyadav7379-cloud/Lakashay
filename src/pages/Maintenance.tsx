import { useMemo, useState } from "react";
import { Panel } from "../components/Panel";
import { DataTable, type Column } from "../components/DataTable";
import { SearchInput, SelectFilter } from "../components/Toolbar";
import { maintenance, topN, tally, fmtDateTime } from "../lib/data";
import type { Maintenance as MaintenanceRow } from "../lib/types";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { Wrench, AlertOctagon, PlaneLanding, Gauge, ClipboardList } from "lucide-react";
import { useIncidentStore } from "../store/useIncidentStore";
import { STATUS_LABEL, STATUS_TONE } from "../lib/incidents";

export default function Maintenance() {
  const [q, setQ] = useState("");
  const [component, setComponent] = useState("");
  const incidents = useIncidentStore((s) => s.incidents);
  const getOrCreateFromMaintenance = useIncidentStore((s) => s.getOrCreateFromMaintenance);
  const setActiveId = useIncidentStore((s) => s.setActiveId);

  const openIncidents = useMemo(
    () => Object.values(incidents).filter((i) => i.status !== "resolved" && i.status !== "closed"),
    [incidents]
  );

  function openWorkOrder(row: MaintenanceRow) {
    const id = getOrCreateFromMaintenance(row);
    setActiveId(id);
  }

  const components = useMemo(() => Array.from(new Set(maintenance.map((m) => m.component))).sort(), []);

  const filtered = useMemo(() => {
    return maintenance.filter((m) => {
      if (component && m.component !== component) return false;
      if (q) {
        const ql = q.toLowerCase();
        if (!m.aircraft.toLowerCase().includes(ql) && !m.id.toLowerCase().includes(ql) && !m.issue.toLowerCase().includes(ql)) return false;
      }
      return true;
    });
  }, [q, component]);

  const byAircraftReg = useMemo(() => topN(tally(maintenance, (m) => m.aircraft), 8), []);
  const byComponent = useMemo(() => topN(tally(maintenance, (m) => m.component), 6), []);

  const avgSeverity = maintenance.reduce((s, m) => s + m.severity, 0) / maintenance.length;
  const groundedCount = maintenance.filter((m) => m.grounded || m.aog).length;

  const columns: Column<MaintenanceRow>[] = [
    { key: "id", header: "Work Order", sortValue: (m) => m.id, render: (m) => <span className="text-mono">{m.id}</span> },
    { key: "aircraft", header: "Aircraft", sortValue: (m) => m.aircraft, render: (m) => <span className="text-mono">{m.aircraft}</span> },
    { key: "flightId", header: "Flight", sortValue: (m) => m.flightId, render: (m) => <span className="text-mono">{m.flightId}</span> },
    { key: "type", header: "Type", sortValue: (m) => m.type },
    { key: "issue", header: "Issue", sortValue: (m) => m.issue },
    { key: "component", header: "Component", sortValue: (m) => m.component },
    { key: "engineer", header: "Engineer", sortValue: (m) => m.engineer, render: (m) => <span className="text-mono">{m.engineer}</span> },
    { key: "reported", header: "Reported", sortValue: (m) => m.reported, render: (m) => <span className="text-mono">{fmtDateTime(m.reported)}</span> },
    { key: "severity", header: "Severity", align: "right", sortValue: (m) => m.severity },
  ];

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <Wrench size={16} className="text-[var(--color-signal)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Total Work Orders</div>
            <div className="text-mono text-xl font-semibold">{maintenance.length.toLocaleString()}</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <AlertOctagon size={16} className="text-[var(--color-critical)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Grounded / AOG</div>
            <div className="text-mono text-xl font-semibold">{groundedCount}</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <PlaneLanding size={16} className="text-[var(--color-azure)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Aircraft Affected</div>
            <div className="text-mono text-xl font-semibold">{new Set(maintenance.map((m) => m.aircraft)).size}</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <Gauge size={16} className="text-[var(--color-amber)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Avg Severity</div>
            <div className="text-mono text-xl font-semibold">{avgSeverity.toFixed(1)} / 5</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <ClipboardList size={16} className="text-[var(--color-violet)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Active Incidents</div>
            <div className="text-mono text-xl font-semibold">{openIncidents.length}</div>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Panel title="Most Reported Aircraft" className="xl:col-span-2" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={byAircraftReg} margin={{ left: -20 }}>
              <CartesianGrid vertical={false} stroke="#1a202c" />
              <XAxis dataKey="name" tick={{ fill: "#9aa5b8", fontSize: 9 }} axisLine={false} tickLine={false} interval={0} angle={-25} textAnchor="end" height={40} />
              <YAxis tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="#fb6f7f" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Issues by Component" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={byComponent} layout="vertical" margin={{ left: 6, right: 12 }}>
              <CartesianGrid horizontal={false} stroke="#1a202c" />
              <XAxis type="number" tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#9aa5b8", fontSize: 10 }} axisLine={false} tickLine={false} width={70} />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} fill="#f7b84b" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      {openIncidents.length > 0 && (
        <Panel title="Active Incident Board" eyebrow="Click to manage" bodyClassName="p-2">
          <div className="flex flex-wrap gap-2 p-2">
            {openIncidents.slice(0, 10).map((inc) => (
              <button
                key={inc.id}
                onClick={() => setActiveId(inc.id)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--color-hairline)] hover:border-[var(--color-signal-dim)] transition-colors text-left"
              >
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: `var(--color-${STATUS_TONE[inc.status]})` }} />
                <span className="text-[11.5px] text-[var(--color-ink)] font-medium truncate max-w-[180px]">{inc.title}</span>
                <span className="text-[10px] font-mono text-[var(--color-ink-faint)] shrink-0">{STATUS_LABEL[inc.status]}</span>
              </button>
            ))}
          </div>
        </Panel>
      )}

      <Panel
        title="Work Order Log"
        eyebrow={`${filtered.length.toLocaleString()} records · click a row to open incident`}
        actions={
          <div className="flex items-center gap-2">
            <SearchInput value={q} onChange={setQ} placeholder="Aircraft, work order, issue…" />
            <SelectFilter value={component} onChange={setComponent} options={components} label="All components" />
          </div>
        }
        className="flex-1 min-h-0"
        bodyClassName="min-h-0"
      >
        <DataTable columns={columns} rows={filtered} rowKey={(m) => m.id} pageSize={9} onRowClick={openWorkOrder} />
      </Panel>
    </div>
  );
}
