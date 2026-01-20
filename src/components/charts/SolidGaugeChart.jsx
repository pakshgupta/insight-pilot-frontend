import HighchartsReact from "highcharts-react-official";
import Highcharts from "../../utils/highchartSetup";

export const SolidGaugeChart = ({ result_data, max = 100000000, title }) => {
  const value = Number(result_data?.[0]?.total ?? 0);
  const options = {
    chart: {
      type: "solidgauge",
      height: "200px",
      backgroundColor: "transparent",
    },
    title: {
      text: title,
      style: { fontSize: "14px", fontWeight: "600" },
    },
    pane: {
      center: ["50%", "65%"],
      size: "100%",
      startAngle: -90,
      endAngle: 90,
      background: {
        innerRadius: "60%",
        outerRadius: "100%",
        shape: "arc",
        backgroundColor: "#f3f4f6",
      },
    },
    tooltip: { enabled: false },
    yAxis: {
      min: 0,
      max,
      stops: [
        [0.3, "#ef4444"],
        [0.6, "#f59e0b"],
        [1, "#22c55e"],
      ],
      lineWidth: 0,
      tickWidth: 0,
      minorTickInterval: undefined,
      tickAmount: 2,
      labels: { enabled: false },
    },
    plotOptions: {
      solidgauge: {
        dataLabels: {
          y: -25,
          borderWidth: 0,
          useHTML: true,
          format: `
            <div style="text-align:center">
              <span style="font-size:28px;font-weight:700">
                {y}
              </span><br/>
              <span style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px">
                Score
              </span>
            </div>
          `,
        },
      },
    },
    series: [
      {
        type: "solidgauge",
        name: "Value",
        data: [value],
      },
    ],
    credits: { enabled: false },
  };

  return <HighchartsReact highcharts={Highcharts} options={options} />;
};
