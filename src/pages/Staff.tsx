import { useMemo, useState } from "react";
import { Panel } from "../components/Panel";
import { DataTable, type Column } from "../components/DataTable";
import { SearchInput, SelectFilter } from "../components/Toolbar";
import { staff, deptFromId, tally, fmtTime } from "../lib/data";
import type { Staff as StaffRow } from "../lib/types";
import { DonutChart, LegendList } from "../components/DonutChart";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { UserCog, Users, Clock3, CalendarCheck } from "lucide-react";

const DEPT_COLORS = ["#5fa8f5", "#4fe8c9", "#f7b84b", "#a58bf5", "#fb6f7f", "#2c8f7c"];
const DEPTS = Array.from(new Set(staff.map((s) => deptFromId(s.id)))).sort();

function hourOf(iso: string) {
  const d = new Date(iso.replace(" ", "T"));
  return isNaN(d.getTime()) ? 0 : d.getHours();
}

export default function Staff() {
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");

  const enriched = useMemo(() => staff.map((s) => ({ ...s, deptLabel: deptFromId(s.id) })), []);

  const filtered = useMemo(() => {
    return enriched.filter((s) => {
      if (dept && s.deptLabel !== dept) return false;
      if (q) {
        const ql = q.toLowerCase();
        if (!s.name.toLowerCase().includes(ql) && !s.id.toLowerCase().includes(ql)) return false;
      }
      return true;
    });
  }, [enriched, q, dept]);

  const deptDist = useMemo(() => tally(enriched, (s) => s.deptLabel), [enriched]);

  const shiftStart = useMemo(() => {
    const buckets = Array.from({ length: 24 }, (_, h) => ({ hour: h, count: 0 }));
    for (const s of staff) buckets[hourOf(s.start)].count++;
    return buckets;
  }, []);

  const onDuty = staff.filter((s) => !s.onLeave).length;

  const columns: Column<StaffRow & { deptLabel: string }>[] = [
    { key: "name", header: "Name", sortValue: (s) => s.name },
    { key: "id", header: "Staff ID", sortValue: (s) => s.id, render: (s) => <span className="text-mono">{s.id}</span> },
    { key: "deptLabel", header: "Department", sortValue: (s) => s.deptLabel },
    { key: "role", header: "Role", sortValue: (s) => s.role },
    { key: "terminal", header: "Terminal", sortValue: (s) => s.terminal },
    { key: "start", header: "Shift Start", sortValue: (s) => s.start, render: (s) => <span className="text-mono">{fmtTime(s.start)}</span> },
    { key: "end", header: "Shift End", sortValue: (s) => s.end, render: (s) => <span className="text-mono">{fmtTime(s.end)}</span> },
    { key: "hours", header: "Hours", align: "right", sortValue: (s) => s.hours },
  ];

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <Users size={16} className="text-[var(--color-signal)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Total Workforce</div>
            <div className="text-mono text-xl font-semibold">{staff.length.toLocaleString()}</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <UserCog size={16} className="text-[var(--color-azure)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">On Duty Today</div>
            <div className="text-mono text-xl font-semibold">{onDuty.toLocaleString()}</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <Clock3 size={16} className="text-[var(--color-amber)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Standard Shift</div>
            <div className="text-mono text-xl font-semibold">8h</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <CalendarCheck size={16} className="text-[var(--color-violet)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Departments</div>
            <div className="text-mono text-xl font-semibold">{DEPTS.length}</div>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Panel title="Workforce by Department" bodyClassName="p-4 flex items-center gap-4">
          <div className="w-28 h-28 shrink-0"><DonutChart data={deptDist} colors={DEPT_COLORS} /></div>
          <LegendList data={deptDist} colors={DEPT_COLORS} />
        </Panel>
        <Panel title="Shift Start Coverage — 24h" className="col-span-2" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={shiftStart} margin={{ left: -20 }}>
              <CartesianGrid vertical={false} stroke="#1a202c" />
              <XAxis dataKey="hour" tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(h) => `${h}:00`} />
              <YAxis tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} labelFormatter={(h) => `${h}:00`} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} fill="#5fa8f5" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <Panel
        title="Staff Roster"
        eyebrow={`${filtered.length.toLocaleString()} records`}
        actions={
          <div className="flex items-center gap-2">
            <SearchInput value={q} onChange={setQ} placeholder="Name or staff ID…" />
            <SelectFilter value={dept} onChange={setDept} options={DEPTS} label="All departments" />
          </div>
        }
        className="flex-1 min-h-0"
        bodyClassName="min-h-0"
      >
        <DataTable columns={columns} rows={filtered} rowKey={(s) => s.id} pageSize={10} />
      </Panel>
    </div>
  );
}
