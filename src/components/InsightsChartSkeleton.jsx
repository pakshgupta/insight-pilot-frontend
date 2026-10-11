const Block = ({ className = "" }) => (
  <div className={`skeleton rounded-xl ${className}`} />
);

const Card = ({ height = "h-[300px]" }) => (
  <div className="space-y-4 rounded-2xl border border-line bg-surface p-5 shadow-card">
    <Block className="h-4 w-1/3" />
    <Block className={`w-full ${height}`} />
  </div>
);

const InsightChartSkeleton = () => (
  <div className="space-y-8" aria-busy="true" aria-label="Loading insights">
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="space-y-3 rounded-2xl border border-line bg-surface p-5 shadow-card"
        >
          <Block className="h-3 w-20" />
          <Block className="h-8 w-28" />
        </div>
      ))}
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      <Card />
      <Card />
      <Card height="h-[240px]" />
      <Card height="h-[240px]" />
    </div>
  </div>
);

export default InsightChartSkeleton;
