import HighchartsReact from "highcharts-react-official";
import Highcharts from "../../utils/highchartSetup";

export const ColumnChart = ({ result_data, title }) => {
  const categories = result_data.map((d) => d.category || d.name || d.label);
  const seriesData = result_data.map((d) => Number(d.total));

  const options = {
    chart: {
      type: "column",
      height: "320px",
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
      column: {
        colorByPoint: true,
        dataLabels: {
          enabled: true,
          format: "{y}",
        },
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
