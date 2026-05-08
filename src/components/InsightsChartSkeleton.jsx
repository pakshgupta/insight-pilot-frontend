// InsightChartSkeleton.jsx

const SkeletonBox = ({ className = "" }) => (
  <div
    className={`animate-pulse rounded-2xl bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 ${className}`}
  />
);

const ChartSkeleton = ({ height = "h-[350px]" }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
      {/* Header */}
      <div className="space-y-3">
        <SkeletonBox className="h-5 w-1/3" />
        <SkeletonBox className="h-4 w-2/3" />
      </div>

      {/* Chart Area */}
      <SkeletonBox className={`w-full ${height} rounded-xl`} />

      {/* Footer Stats */}
      <div className="flex justify-between pt-2">
        <SkeletonBox className="h-4 w-20" />
        <SkeletonBox className="h-4 w-16" />
      </div>
    </div>
  );
};

const KPIGridSkeleton = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4"
        >
          <SkeletonBox className="h-4 w-24" />
          <SkeletonBox className="h-10 w-32" />
          <SkeletonBox className="h-3 w-20" />
        </div>
      ))}
    </div>
  );
};

const SectionSkeleton = ({ titleWidth = "w-52", charts = 2, chartHeight }) => {
  return (
    <section className="space-y-6">
      {/* Section Heading */}
      <SkeletonBox className={`h-7 ${titleWidth}`} />

      {/* Dynamic Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: charts }).map((_, i) => (
          <ChartSkeleton key={i} height={chartHeight} />
        ))}
      </div>
    </section>
  );
};

const InsightChartSkeleton = ({
  trendCharts = 3,
  breakdownCharts = 4,
  anomalyCharts = 1,
  distributionCharts = 2,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* HEADER */}
        <div className="space-y-4">
          <SkeletonBox className="h-10 w-72" />
          <SkeletonBox className="h-5 w-96" />
        </div>

        {/* SNAPSHOT */}
        <section className="space-y-6">
          <SkeletonBox className="h-7 w-40" />

          {/* Overview Card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5">
            <SkeletonBox className="h-5 w-48" />
            <SkeletonBox className="h-24 w-full rounded-xl" />
          </div>

          {/* KPI GRID */}
          <KPIGridSkeleton />
        </section>

        {/* ANOMALIES */}
        {anomalyCharts > 0 && (
          <SectionSkeleton
            titleWidth="w-64"
            charts={anomalyCharts}
            chartHeight="h-[420px]"
          />
        )}

        {/* TRENDS */}
        <SectionSkeleton
          titleWidth="w-56"
          charts={trendCharts}
          chartHeight="h-[400px]"
        />

        {/* BREAKDOWN */}
        <SectionSkeleton
          titleWidth="w-72"
          charts={breakdownCharts}
          chartHeight="h-[350px]"
        />

        {/* DISTRIBUTION */}
        <SectionSkeleton
          titleWidth="w-64"
          charts={distributionCharts}
          chartHeight="h-[350px]"
        />
      </div>
    </div>
  );
};

export default InsightChartSkeleton;
