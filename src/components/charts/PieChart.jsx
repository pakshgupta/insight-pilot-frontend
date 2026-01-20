import HighchartsReact from "highcharts-react-official";
import Highcharts from "../../utils/highchartSetup";

export const PieChart = ({ result_data, title }) => {
  const seriesData = result_data.map((d) => ({
    name: d.category || d.name || d.label,
    y: Number(d.total),
  }));

  const options = {
    chart: {
      type: "pie",
      height: "320px",
      backgroundColor: "transparent",
    },
    title: {
      text: title,
      align: "left",
      style: { fontSize: "16px", fontWeight: "600" },
    },
    plotOptions: {
      pie: {
        innerSize: "50%",
        dataLabels: {
          enabled: true,
          format: "<b>{point.name}</b>: {point.percentage:.1f}%",
        },
      },
    },
    series: [
      {
        name: "Share",
        data: seriesData,
      },
    ],
    credits: { enabled: false },
  };

  return <HighchartsReact highcharts={Highcharts} options={options} />;
};
