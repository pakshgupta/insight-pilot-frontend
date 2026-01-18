export default function PreviewSkeleton() {
  return (
    <div className="rounded-2xl border bg-white p-6 animate-pulse">
      <div className="h-4 w-40 bg-zinc-200 rounded mb-2" />
      <div className="h-3 w-64 bg-zinc-100 rounded mb-6" />

      <div className="space-y-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-4 bg-zinc-100 rounded" />
        ))}
      </div>
    </div>
  );
}
