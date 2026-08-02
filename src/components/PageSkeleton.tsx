export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-4 animate-pulse" aria-busy="true" aria-label="Loading page">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="panel h-[86px]" />
        ))}
      </div>
      <div className="panel h-40" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="panel h-40" />
        <div className="panel h-40" />
        <div className="panel h-40" />
      </div>
      <div className="panel flex-1 min-h-[240px]" />
    </div>
  );
}
