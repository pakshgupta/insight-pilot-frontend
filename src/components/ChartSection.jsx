import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";

function ChartSection({ chartType, config }) {
  if (chartType === "metric") {
    const stats = config?.[0]?.data?.[0] || [];

    // Label mapping based on backend order
    const labels = ["Average", "Median", "Minimum", "Maximum", "Std Deviation"];

    // Create metrics dynamically
    const metrics = stats
      .map((value, index) => ({
        label: labels[index],
        value,
      }))
      .filter(
        (m) =>
          m.value !== undefined &&
          m.value !== null &&
          m.value !== "" &&
          !isNaN(Number(m.value)),
      );

    return (
      <div className="rounded-xl border p-4">
        <h2 className="text-lg font-semibold mb-4 text-center">
          Summary Metrics
        </h2>

        <div
          className={`grid gap-4 ${
            metrics.length === 1
              ? "grid-cols-1"
              : metrics.length === 2
                ? "grid-cols-2"
                : "grid-cols-2 md:grid-cols-5"
          }`}
        >
          {metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-lg border p-3 text-center bg-white shadow-sm"
            >
              <p className="text-sm text-gray-500">{m.label}</p>

              <p className="text-xl font-bold">{Number(m.value).toFixed(2)}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const normalizedSeries = config[0].data.map(([label, value]) => [
    label,
    Number(value),
  ]);
  const xAxis = config[0].data?.map((item) => item[0]) || [];

  const options = {
    chart: { type: chartType },
    // title: { text: chart.title },
    xAxis: { categories: xAxis },
    series: [
      {
        name: "Data",
        data: normalizedSeries,
      },
    ],
    credits: { enabled: false },
  };

  return (
    <div className="rounded-xl border p-4">
      <HighchartsReact highcharts={Highcharts} options={options} />
    </div>
  );
}
export default ChartSection;
