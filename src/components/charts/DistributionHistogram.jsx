import HighchartsReact from "highcharts-react-official";
import Highcharts from "../../utils/highchartSetup";

const DistributionHistogram = ({ insight }) => {
  const data = insight.result_data || [];
  //   const meta = insight.metadata || {};

  if (!data.length) return null;

  // Build readable bucket labels
  const categories = data.map((d, idx) => {
    const start = Number(d.bucket_start);
    const next = data[idx + 1]?.bucket_start;
    // const end = next ? Number(next) : start;

    return `₹${start.toFixed(0)}${next ? ` – ₹${Number(next).toFixed(0)}` : "+"}`;
  });

  const seriesData = data.map((d) => Number(d.frequency));

  const options = {
    chart: {
      type: "column",
      height: 360,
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
      title: {
        text: "Unit Price Range",
      },
      labels: {
        rotation: -30,
      },
    },

    yAxis: {
      title: {
        text: "Frequency",
      },
      allowDecimals: false,
    },

    tooltip: {
      formatter: function () {
        return `
          <b>${this.x}</b><br/>
          Records: ${this.y}
        `;
      },
    },

    plotOptions: {
      column: {
        pointPadding: 0,
        groupPadding: 0,
        borderWidth: 0,
      },
    },

    series: [
      {
        name: "Frequency",
        data: seriesData,
        color: "#6366f1",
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

export default DistributionHistogram;
