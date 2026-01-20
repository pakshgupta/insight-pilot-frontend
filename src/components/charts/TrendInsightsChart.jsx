import HighchartsReact from "highcharts-react-official";
import Highcharts from "../../utils/highchartSetup";

const TrendInsightChart = ({ insight }) => {
  const data = insight.result_data || [];
  const meta = insight.metadata || {};

  if (!data.length) return null;

  // Prepare series (default: total)
  const seriesData = data.map((d) => [
    new Date(d.period).getTime(),
    Number(d[meta.yAxis || "total"]),
  ]);

  const options = {
    chart: {
      type: "areaspline",
      height: 380,
      zoomType: "x",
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
      type: "datetime",
      title: { text: null },
    },

    yAxis: {
      title: {
        text:
          meta.yAxis === "average" ? "Average Unit Price" : "Total Unit Price",
      },
    },

    tooltip: {
      shared: true,
      formatter: function () {
        const point = this.points[0].point;
        const row = data[this.points[0].point.index];

        return `
          <b>${Highcharts.dateFormat("%B %Y", point.x)}</b><br/>
          <span>Total:</span> ₹${Number(row.total).toLocaleString("en-IN")}<br/>
          <span>Average:</span> ₹${Number(row.average).toFixed(2)}<br/>
          <span>Records:</span> ${row.count}
        `;
      },
    },

    plotOptions: {
      areaspline: {
        fillOpacity: 0.18,
        marker: {
          enabled: false,
        },
      },
      series: {
        lineWidth: 2,
      },
    },

    series: [
      {
        name: "Unit Price",
        data: seriesData,
        color: "#2563eb",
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

export default TrendInsightChart;
