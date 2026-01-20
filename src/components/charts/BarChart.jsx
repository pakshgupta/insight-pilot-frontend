import HighchartsReact from "highcharts-react-official";
import Highcharts from "../../utils/highchartSetup";

export const BarChart = ({ result_data, title }) => {
  const categories = result_data.map(
    (d) => d.product_name || d.category || d.name,
  );
  const seriesData = result_data.map((d) => Number(d.total));

  const options = {
    chart: {
      type: "bar",
      height: Math.max(300, categories.length * 40),
      backgroundColor: "transparent",
    },
    title: {
      text: title,
      align: "left",
      style: { fontSize: "16px", fontWeight: "600" },
    },
    xAxis: {
      categories,
      gridLineWidth: 0,
    },
    yAxis: {
      title: { text: "Total" },
      gridLineColor: "#f3f4f6",
    },
    plotOptions: {
      bar: {
        dataLabels: {
          enabled: true,
          format: "{y}",
        },
        colorByPoint: true,
      },
    },
    series: [
      {
        name: title,
        data: seriesData,
      },
    ],
    legend: { enabled: false },
    credits: { enabled: false },
  };

  return <HighchartsReact highcharts={Highcharts} options={options} />;
};
