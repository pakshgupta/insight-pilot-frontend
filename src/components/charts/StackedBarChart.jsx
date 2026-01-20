import HighchartsReact from "highcharts-react-official";
import Highcharts from "../../utils/highchartSetup";

const StackedBarChart = ({ insight }) => {
  const data = insight.result_data || [];
  const meta = insight.metadata || {};

  if (!data.length) return null;

  const xKey = meta.xAxis || "dimension1";
  const yKey = meta.yAxis || "total";
  const stackKey = meta.stackBy || "dimension2";

  // Unique x-axis categories (product names)
  const categories = [...new Set(data.map((d) => d[xKey]))];

  // Unique stack groups (categories)
  const stacks = [...new Set(data.map((d) => d[stackKey]))];

  // Build series per stack
  const series = stacks.map((stack) => {
    const stackData = categories.map((cat) => {
      const match = data.find((d) => d[xKey] === cat && d[stackKey] === stack);
      return match ? Number(match[yKey]) : 0;
    });

    return {
      name: stack,
      data: stackData,
      stack: "total",
    };
  });

  const options = {
    chart: {
      type: "bar",
      height: 420,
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
        style: { fontSize: "12px" },
      },
    },

    yAxis: {
      min: 0,
      title: {
        text: "Total Unit Price",
      },
      labels: {
        formatter() {
          return `₹${Number(this.value).toLocaleString("en-IN")}`;
        },
      },
      stackLabels: {
        enabled: true,
        formatter() {
          return `₹${Number(this.total).toLocaleString("en-IN")}`;
        },
        style: {
          fontWeight: "600",
        },
      },
    },

    legend: {
      reversed: true,
    },

    tooltip: {
      formatter: function () {
        return `
          <b>${this.x}</b><br/>
          Category: ${this.series.name}<br/>
          Total: ₹${Number(this.y).toLocaleString("en-IN")}
        `;
      },
    },

    plotOptions: {
      series: {
        stacking: "normal",
        borderWidth: 0,
      },
    },

    series,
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

export default StackedBarChart;
