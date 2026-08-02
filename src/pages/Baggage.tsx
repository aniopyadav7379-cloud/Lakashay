import { useMemo, useState } from "react";
import { Panel } from "../components/Panel";
import { type Column } from "../components/DataTable";
import { VirtualTable } from "../components/VirtualTable";
import { SearchInput } from "../components/Toolbar";
import { baggage, avg, fmtTime } from "../lib/data";
import type { Bag } from "../lib/types";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { Luggage, Weight, MapPin, Clock3 } from "lucide-react";

export default function BaggagePage() {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    if (!q) return baggage;
    const ql = q.toLowerCase();
    return baggage.filter((b) => b.id.toLowerCase().includes(ql) || b.pnr.toLowerCase().includes(ql) || b.flightId.toLowerCase().includes(ql));
  }, [q]);

  const weightBuckets = useMemo(() => {
    const buckets = [
      { name: "0-10kg", value: 0 }, { name: "10-15kg", value: 0 }, { name: "15-20kg", value: 0 },
      { name: "20-25kg", value: 0 }, { name: "25-30kg", value: 0 }, { name: "30kg+", value: 0 },
    ];
    for (const b of baggage) {
      if (b.weight < 10) buckets[0].value++;
      else if (b.weight < 15) buckets[1].value++;
      else if (b.weight < 20) buckets[2].value++;
      else if (b.weight < 25) buckets[3].value++;
      else if (b.weight < 30) buckets[4].value++;
      else buckets[5].value++;
    }
    return buckets;
  }, []);

  const avgWeight = avg(baggage, (b) => b.weight);
  const overweight = baggage.filter((b) => b.weight > 32).length;

  const columns: Column<Bag>[] = [
    { key: "id", header: "Tag ID", sortValue: (b) => b.id, render: (b) => <span className="text-mono">{b.id}</span> },
    { key: "pnr", header: "PNR", sortValue: (b) => b.pnr, render: (b) => <span className="text-mono">{b.pnr}</span> },
    { key: "flightId", header: "Flight", sortValue: (b) => b.flightId, render: (b) => <span className="text-mono">{b.flightId}</span> },
    { key: "weight", header: "Weight", align: "right", sortValue: (b) => b.weight, render: (b) => (
      <span className="text-mono" style={{ color: b.weight > 32 ? "var(--color-amber)" : "var(--color-ink)" }}>{b.weight}kg</span>
    ) },
    { key: "stage", header: "Stage", sortValue: (b) => b.stage },
    { key: "location", header: "Belt / Location", sortValue: (b) => b.location },
    { key: "area", header: "Area", sortValue: (b) => b.area },
    { key: "checkin", header: "Check-in Time", sortValue: (b) => b.checkin, render: (b) => <span className="text-mono">{fmtTime(b.checkin)}</span> },
  ];

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <Luggage size={16} className="text-[var(--color-signal)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Total Bags Handled</div>
            <div className="text-mono text-xl font-semibold">{baggage.length.toLocaleString()}</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <Weight size={16} className="text-[var(--color-azure)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Average Weight</div>
            <div className="text-mono text-xl font-semibold">{avgWeight.toFixed(1)}kg</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <MapPin size={16} className="text-[var(--color-amber)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Overweight (32kg+)</div>
            <div className="text-mono text-xl font-semibold">{overweight}</div>
          </div>
        </Panel>
        <Panel bodyClassName="p-4 flex items-center gap-3">
          <Clock3 size={16} className="text-[var(--color-violet)]" />
          <div>
            <div className="text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)]">Loaded Successfully</div>
            <div className="text-mono text-xl font-semibold">{baggage.filter((b) => b.status === "Loaded").length.toLocaleString()}</div>
          </div>
        </Panel>
      </div>

      <Panel title="Weight Distribution" bodyClassName="p-4">
        <ResponsiveContainer width="100%" height={130}>
          <BarChart data={weightBuckets} margin={{ left: -20 }}>
            <CartesianGrid vertical={false} stroke="#1a202c" />
            <XAxis dataKey="name" tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#5b6478", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#10141c", border: "1px solid #232a38", borderRadius: 8, fontSize: 12 }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="#4fe8c9" />
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <Panel
        title="Baggage Tracking"
        eyebrow={`${filtered.length.toLocaleString()} records`}
        actions={<SearchInput value={q} onChange={setQ} placeholder="Tag ID, PNR, flight…" />}
        className="flex-1 min-h-0"
        bodyClassName="min-h-0"
      >
        <VirtualTable columns={columns} rows={filtered} rowKey={(b) => b.id} />
      </Panel>
    </div>
  );
}
