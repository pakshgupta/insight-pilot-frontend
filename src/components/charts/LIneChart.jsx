import HighchartsReact from "highcharts-react-official";
import Highcharts from "../../utils/highchartSetup";

export const LineChart = ({ result_data, title }) => {
  const seriesData = result_data.map((d) => [
    new Date(d.date).getTime(),
    Number(d.total),
  ]);

  const options = {
    chart: {
      type: "areaspline",
      zoomType: "x",
      height: "300px",
      backgroundColor: "transparent",
    },
    title: {
      text: title,
      align: "left",
      style: { fontSize: "16px", fontWeight: "600" },
    },
    xAxis: {
      type: "datetime",
      tickPixelInterval: 120,
      gridLineWidth: 1,
      gridLineColor: "#f3f4f6",
    },
    yAxis: {
      title: { text: "Value" },
      gridLineColor: "#f3f4f6",
    },
    boost: {
      enabled: true,
      useGPUTranslations: true,
    },
    plotOptions: {
      series: {
        boostThreshold: 500,
        marker: { enabled: false },
        lineWidth: 2,
      },
      areaspline: {
        fillOpacity: 0.15,
      },
    },
    series: [
      {
        name: "Trend",
        data: seriesData,
        color: "#2563eb",
        dataGrouping: {
          enabled: true,
          approximation: "average",
          units: [
            ["day", [1]],
            ["week", [1]],
            ["month", [1]],
          ],
        },
      },
    ],
    credits: { enabled: false },
  };

  return <HighchartsReact highcharts={Highcharts} options={options} />;
};
