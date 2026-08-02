import { useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ChevronUp, ChevronDown } from "lucide-react";
import type { Column } from "./DataTable";

const ROW_HEIGHT = 36;

export function VirtualTable<T>({
  columns, rows, onRowClick, rowKey, initialSortKey,
}: {
  columns: Column<T>[];
  rows: T[];
  onRowClick?: (row: T) => void;
  rowKey: (row: T) => string;
  initialSortKey?: string;
}) {
  const [sortKey, setSortKey] = useState<string | null>(initialSortKey ?? null);
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const parentRef = useRef<HTMLDivElement>(null);

  const sorted = useMemo(() => {
    if (!sortKey) return rows;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return rows;
    return [...rows].sort((a, b) => {
      const av = col.sortValue!(a);
      const bv = col.sortValue!(b);
      if (av < bv) return -1 * sortDir;
      if (av > bv) return 1 * sortDir;
      return 0;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, sortKey, sortDir]);

  const virtualizer = useVirtualizer({
    count: sorted.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 14,
  });

  function toggleSort(key: string) {
    if (sortKey === key) setSortDir((d) => (d === 1 ? -1 : 1));
    else { setSortKey(key); setSortDir(1); }
  }

  const template = columns.map((c) => c.width ?? "minmax(96px, 1fr)").join(" ");
  const items = virtualizer.getVirtualItems();

  return (
    <div className="flex flex-col h-full min-h-0">
      <div
        ref={parentRef}
        className="flex-1 min-h-0 overflow-auto scrollbar-thin relative"
        role="table"
        aria-label="Virtualized data table"
        aria-rowcount={sorted.length}
      >
        <div
          role="row"
          className="sticky top-0 z-10 grid bg-[var(--color-panel)] border-b border-[var(--color-hairline)]"
          style={{ gridTemplateColumns: template }}
        >
          {columns.map((c) => (
            <div
              key={c.key}
              role="columnheader"
              onClick={() => c.sortValue && toggleSort(c.key)}
              className={`text-[10px] uppercase tracking-wider font-mono text-[var(--color-ink-faint)] font-medium px-3 py-2.5 whitespace-nowrap flex items-center gap-1 ${c.sortValue ? "cursor-pointer select-none hover:text-[var(--color-ink-dim)]" : ""} ${c.align === "right" ? "justify-end" : c.align === "center" ? "justify-center" : "justify-start"}`}
            >
              {c.header}
              {sortKey === c.key && (sortDir === 1 ? <ChevronUp size={11} /> : <ChevronDown size={11} />)}
            </div>
          ))}
        </div>

        <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
          {items.map((vi) => {
            const row = sorted[vi.index];
            return (
              <div
                key={rowKey(row)}
                role="row"
                onClick={() => onRowClick?.(row)}
                style={{
                  position: "absolute", top: 0, left: 0, right: 0,
                  height: vi.size, transform: `translateY(${vi.start}px)`,
                  gridTemplateColumns: template,
                }}
                className={`grid items-center border-b border-[var(--color-hairline-soft)] text-[12.5px] text-[var(--color-ink)] ${onRowClick ? "cursor-pointer hover:bg-white/[0.03]" : ""} ${vi.index % 2 === 1 ? "bg-white/[0.012]" : ""}`}
              >
                {columns.map((c) => (
                  <div
                    key={c.key}
                    role="cell"
                    className={`px-3 truncate ${c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : "text-left"}`}
                  >
                    {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? "")}
                  </div>
                ))}
              </div>
            );
          })}
          {sorted.length === 0 && (
            <div className="text-center py-10 text-[var(--color-ink-faint)] text-xs">
              No records match the current filters
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between px-3 py-2 border-t border-[var(--color-hairline-soft)] text-[11px] text-[var(--color-ink-faint)] font-mono shrink-0">
        <span>{sorted.length.toLocaleString()} records</span>
        <span className="text-[var(--color-signal-dim)]">virtualized · smooth scroll</span>
      </div>
    </div>
  );
}
