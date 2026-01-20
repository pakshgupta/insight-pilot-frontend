import HighchartsReact from "highcharts-react-official";
import Highcharts from "../../utils/highchartSetup";

const CorrelationScatterChart = ({ insight }) => {
  const data = insight.result_data || [];
  const meta = insight.metadata || {};

  if (!data.length) return null;

  const scatterData = data.map((d) => ({
    x: Number(d[meta.xAxis || "x_value"]),
    y: Number(d[meta.yAxis || "y_value"]),
  }));

  const options = {
    chart: {
      type: "scatter",
      height: 380,
      zoomType: "xy",
    },

    title: {
      text: insight.title,
      align: "left",
    },

    subtitle: {
      text: insight.description,
      align: "left",
      style: { color: "#64748b" },
    },

    xAxis: {
      title: {
        text: "Quantity",
      },
      allowDecimals: false,
    },

    yAxis: {
      title: {
        text: "Unit Price",
      },
      labels: {
        formatter() {
          return `₹${this.value}`;
        },
      },
    },

    tooltip: {
      pointFormatter: function () {
        return `
          Quantity: <b>${this.x}</b><br/>
          Unit Price: <b>₹${this.y}</b>
        `;
      },
    },

    plotOptions: {
      scatter: {
        marker: {
          radius: 4,
          symbol: "circle",
        },
        states: {
          hover: {
            enabled: true,
            lineWidthPlus: 0,
          },
        },
      },
      series: {
        color: "rgba(37, 99, 235, 0.6)",
      },
    },

    series: [
      {
        name: "Observations",
        data: scatterData,
      },
    ],
  };

  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: "14px",
        padding: "16px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        marginBottom: "24px",
      }}
    >
      <HighchartsReact highcharts={Highcharts} options={options} />
    </div>
  );
};

export default CorrelationScatterChart;
