import HighchartsReact from "highcharts-react-official";
import Highcharts from "../../utils/highchartSetup";

const MultiSeriesTrendChart = ({ insight }) => {
  const data = insight.result_data || [];
  const meta = insight.metadata || {};

  if (!data.length) return null;

  const xKey = meta.xAxis || "period";
  const yKey = meta.yAxis || "total";
  const seriesKey = meta.seriesBy || "category";

  // Unique sorted periods
  const periods = [...new Set(data.map((d) => d[xKey]))].sort(
    (a, b) => new Date(a) - new Date(b),
  );

  // Unique series names (categories)
  const seriesNames = [...new Set(data.map((d) => d[seriesKey]))];

  // Build series
  const series = seriesNames.map((name) => {
    const seriesData = periods.map((period) => {
      const match = data.find(
        (d) => d[xKey] === period && d[seriesKey] === name,
      );
      return match
        ? [new Date(period).getTime(), Number(match[yKey])]
        : [new Date(period).getTime(), 0];
    });

    return {
      name,
      data: seriesData,
      marker: { enabled: false },
    };
  });

  const options = {
    chart: {
      type: "line",
      height: 420,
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
        text: "Total Unit Price",
      },
      labels: {
        formatter() {
          return `₹${Number(this.value).toLocaleString("en-IN")}`;
        },
      },
    },

    tooltip: {
      shared: true,
      formatter: function () {
        let tooltip = `<b>${Highcharts.dateFormat("%B %Y", this.x)}</b><br/>`;

        this.points.forEach((point) => {
          tooltip += `
            <span style="color:${point.color}">●</span>
            ${point.series.name}: 
            <b>₹${Number(point.y).toLocaleString("en-IN")}</b><br/>
          `;
        });

        return tooltip;
      },
    },

    plotOptions: {
      series: {
        lineWidth: 2,
      },
    },

    legend: {
      align: "center",
      verticalAlign: "bottom",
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

export default MultiSeriesTrendChart;
