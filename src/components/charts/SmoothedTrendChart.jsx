import HighchartsReact from "highcharts-react-official";
import Highcharts from "../../utils/highchartSetup";

const SmoothedTrendChart = ({ insight }) => {
  const data = insight.result_data || [];
  const meta = insight.metadata || {};

  if (!data.length) return null;

  const xKey = meta.xAxis || "date";

  const dailySeries = data.map((d) => [
    new Date(d[xKey]).getTime(),
    Number(d.daily_total),
  ]);

  const movingAvgSeries = data.map((d) => [
    new Date(d[xKey]).getTime(),
    Number(d.moving_avg_7day),
  ]);

  const options = {
    chart: {
      type: "line",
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
    },

    yAxis: {
      title: {
        text: "Unit Price",
      },
    },

    tooltip: {
      shared: true,
      formatter: function () {
        const idx = this.points[0].point.index;
        const row = data[idx];

        return `
          <b>${Highcharts.dateFormat("%d %b %Y", this.x)}</b><br/>
          Daily Total: ₹${Number(row.daily_total).toLocaleString("en-IN")}<br/>
          7-Day Avg: ₹${Number(row.moving_avg_7day).toFixed(2)}
        `;
      },
    },

    plotOptions: {
      series: {
        marker: { enabled: false },
      },
    },

    series: [
      {
        name: "Daily Total",
        data: dailySeries,
        color: "#94a3b8",
        lineWidth: 1,
        opacity: 0.6,
      },
      {
        name: "7-Day Moving Average",
        data: movingAvgSeries,
        color: "#2563eb",
        lineWidth: 3,
        zIndex: 2,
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

export default SmoothedTrendChart;
