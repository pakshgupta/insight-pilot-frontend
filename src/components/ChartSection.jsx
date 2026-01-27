import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";

function ChartSection({ chartType, config }) {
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
