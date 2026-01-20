import HighchartsReact from "highcharts-react-official";
import Highcharts from "../../utils/highchartSetup";

const TopNBarChart = ({ insight }) => {
  const data = insight.result_data || [];
  const meta = insight.metadata || {};

  if (!data.length) return null;

  const categories = data.map((d) => d[meta.xAxis || "category"]);
  const seriesData = data.map((d) => Number(d[meta.yAxis || "total"]));

  const options = {
    chart: {
      type: "bar",
      height: 380,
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
      categories,
      title: { text: null },
      labels: {
        style: {
          fontSize: "12px",
        },
      },
    },

    yAxis: {
      title: {
        text: "Total Unit Price",
      },
      labels: {
        formatter() {
          return `₹${Number(this.value).toLocaleString("en-IN")}`;
        },
      },
    },

    tooltip: {
      formatter: function () {
        const row = data[this.point.index];

        return `
          <b>${row.category}</b><br/>
          Total: ₹${Number(row.total).toLocaleString("en-IN")}<br/>
          Average: ₹${Number(row.average).toFixed(2)}<br/>
          Records: ${row.count}
        `;
      },
    },

    plotOptions: {
      bar: {
        borderRadius: 4,
        dataLabels: {
          enabled: true,
          formatter: function () {
            return `₹${Number(this.y).toLocaleString("en-IN")}`;
          },
          style: {
            fontSize: "11px",
            fontWeight: "500",
          },
        },
      },
      series: {
        color: "#22c55e",
      },
    },

    series: [
      {
        name: "Total Unit Price",
        data: seriesData,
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

export default TopNBarChart;
