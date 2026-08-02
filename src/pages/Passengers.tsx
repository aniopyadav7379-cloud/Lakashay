import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Panel } from "../components/Panel";
import { type Column } from "../components/DataTable";
import { VirtualTable } from "../components/VirtualTable";
import { SearchInput, SelectFilter } from "../components/Toolbar";
import { passengers, tally, fmtTime } from "../lib/data";
import type { Passenger } from "../lib/types";
import { DonutChart, LegendList } from "../components/DonutChart";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { Star, Repeat } from "lucide-react";

const NATIONALITIES = Array.from(new Set(passengers.map((p) => p.nationality))).sort();
const CLASS_COLORS = ["#5fa8f5", "#4fe8c9"];
const SEG_COLORS = ["#a58bf5", "#f7b84b", "#4fe8c9", "#5fa8f5"];

export default function Passengers() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [nationality, setNationality] = useState("");
  const [klass, setKlass] = useState("");

  const filtered = useMemo(() => {
    return passengers.filter((p) => {
      if (nationality && p.nationality !== nationality) return false;
      if (klass && p.class !== klass) return false;
      if (q) {
        const ql = q.toLowerCase();
        if (!p.name.toLowerCase().includes(ql) && !p.pnr.toLowerCase().includes(ql) && !p.flightId.toLowerCase().includes(ql)) return false;
      }
      return true;
    });
  }, [q, nationality, klass]);

  const classDist = useMemo(() => tally(passengers, (p) => p.class), []);
  const segDist = useMemo(() => tally(passengers, (p) => p.segment), []);
  const ageBuckets = useMemo(() => {
    const buckets = [
      { name: "0-17", value: 0 }, { name: "18-30", value: 0 }, { name: "31-45", value: 0 },
      { name: "46-60", value: 0 }, { name: "61+", value: 0 },
    ];
    for (const p of passengers) {
      if (p.age < 18) buckets[0].value++;
      else if (p.age <= 30) buckets[1].value++;
      else if (p.age <= 45) buckets[2].value++;
      else if (p.age <= 60) buckets[3].value++;
      else buckets[4].value++;
    }
    return buckets;
  }, []);

  const vipCount = passengers.filter((p) => p.vip).length;
  const freqCount = passengers.filter((p) => p.freqFlyer).length;

  const columns: Column<Passenger>[] = [
    { key: "name", header: "Passenger", sortValue: (p) => p.name, render: (p) => (
      <span className="flex items-center gap-1.5">
        {p.name}
        {p.vip && <Star size={11} className="text-[var(--color-amber)]" fill="var(--color-amber)" />}
      </span>
    ) },
    { key: "pnr", header: "PNR", sortValue: (p) => p.pnr, render: (p) => <span className="text-mono">{p.pnr}</span> },
    { key: "flightId", header: "Flight", sortValue: (p) => p.flightId, render: (p) => <span className="text-mono">{p.flightId}</span> },
    { key: "seat", header: "Seat", sortValue: (p) => p.seat },
    { key: "class", header: "Class", sortValue: (p) => p.class },
    { key: "nationality", header: "Nationality", sortValue: (p) => p.nationality },
    { key: "age", header: "Age", align: "right", sortValue: (p) => p.age },
    { key: "checkin", header: "Check-in", sortValue: (p) => p.checkin, render: (p) => <span className="text-mono">{fmtTime(p.checkin)}</span> },
    { key: "freq", header: "Frequent Flyer", align: "center", render: (p) => p.freqFlyer ? <Repeat size={12} className="inline text-[var(--color-signal)]" /> : <span className="text-[var(--color-ink-faint)]">—</span> },
  ];

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Panel bodyClassName="p-4">
          <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Total Passengers</div>
          <div className="text-mono text-2xl font-semibold mt-1">{passengers.length.toLocaleString()}</div>
        </Panel>
        <Panel bodyClassName="p-4">
          <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">VIP Guests</div>
          <div className="text-mono text-2xl font-semibold mt-1 text-[var(--color-amber)]">{vipCount}</div>
        </Panel>
        <Panel bodyClassName="p-4">
          <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Frequent Flyers</div>
          <div className="text-mono text-2xl font-semibold mt-1 text-[var(--color-signal)]">{freqCount}</div>
        </Panel>
        <Panel bodyClassName="p-4">
          <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Business Class</div>
          <div className="text-mono text-2xl font-semibold mt-1">{classDist.find((c) => c.name === "Business")?.value ?? 0}</div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Panel title="Travel Class Split" bodyClassName="p-4 flex items-center gap-4">
          <div className="w-24 h-24 shrink-0"><DonutChart data={classDist} colors={CLASS_COLORS} /></div>
          <LegendList data={classDist} colors={CLASS_COLORS} />
        </Panel>
        <Panel title="Passenger Segment" bodyClassName="p-4 flex items-center gap-4">
          <div className="w-24 h-24 shrink-0"><DonutChart data={segDist} colors={SEG_COLORS} /></div>
          <LegendList data={segDist} colors={SEG_COLORS} />
        </Panel>
        <Panel title="Age Distribution" bodyClassName="p-4">
          <ResponsiveContainer width="100%" height={130}>
            <BarChart data={ageBuckets} margin={{ left: -20 }}>
              <CartesianGrid vertical={false} stroke="#1a202c" />
              <XAxis dataKey="name" tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="#a58bf5" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <Panel
        title="Passenger Manifest"
        eyebrow={`${filtered.length.toLocaleString()} of ${passengers.length.toLocaleString()}`}
        actions={
          <div className="flex items-center gap-2">
            <SearchInput value={q} onChange={setQ} placeholder="Name, PNR, flight…" />
            <SelectFilter value={nationality} onChange={setNationality} options={NATIONALITIES} label="All nationalities" />
            <SelectFilter value={klass} onChange={setKlass} options={["Economy", "Business"]} label="All classes" />
          </div>
        }
        className="flex-1 min-h-0"
        bodyClassName="min-h-0"
      >
        <VirtualTable columns={columns} rows={filtered} rowKey={(p) => p.pnr + p.flightId} />
      </Panel>
    </div>
  );
}
