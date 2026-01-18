import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import "highcharts/highcharts-more";
import "highcharts/modules/solid-gauge";

const SolidGaugeChart = ({ result_data, max = 100000000 }) => {
  const value = Number(result_data?.[0]?.total ?? 0);
  const options = {
    chart: {
      type: "solidgauge",
      height: "220px",
    },

    title: undefined,

    pane: {
      center: ["50%", "60%"],
      size: "100%",
      startAngle: -90,
      endAngle: 90,
      background: {
        innerRadius: "60%",
        outerRadius: "100%",
        shape: "arc",
      },
    },

    tooltip: {
      enabled: false,
    },

    yAxis: {
      min: 0,
      max,
      stops: [
        [0.3, "#ef4444"], // red
        [0.6, "#f59e0b"], // amber
        [1, "#22c55e"], // green
      ],
      lineWidth: 0,
      tickWidth: 0,
      minorTickInterval: undefined,
      tickAmount: 2,
      labels: {
        enabled: false,
      },
    },

    plotOptions: {
      solidgauge: {
        dataLabels: {
          y: -20,
          borderWidth: 0,
          useHTML: true,
          format: `
            <div style="text-align:center">
              <span style="font-size:24px;font-weight:600">
                {y}
              </span><br/>
              <span style="font-size:12px;color:#666">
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
  };

  return <HighchartsReact highcharts={Highcharts} options={options} />;
};

const InsightChart = ({ insight }) => {
  const { chart_type, title, result_data } = insight;

  // ---------- KPI ----------
  if (chart_type === "kpi") {
    return <SolidGaugeChart result_data={result_data} />;
  }

  // ---------- LINE ----------
  if (chart_type === "line") {
    const seriesData = result_data.map((d) => [
      new Date(d.date).getTime(),
      Number(d.total),
    ]);

    const options = {
      chart: {
        type: "areaspline",
        zoomType: "x",
      },

      title: { text: title },

      xAxis: {
        type: "datetime",
        tickPixelInterval: 120,
      },

      yAxis: {
        title: { text: "Unit Price" },
      },

      boost: {
        enabled: true,
        useGPUTranslations: true,
      },

      plotOptions: {
        series: {
          boostThreshold: 500,
          marker: { enabled: false },
          lineWidth: 1,
        },
        areaspline: {
          fillOpacity: 0.18,
        },
      },

      series: [
        {
          name: "Unit price trend",
          data: seriesData,
          color: "#2563eb",

          // ⭐ THIS IS THE MAGIC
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
    };

    return <HighchartsReact highcharts={Highcharts} options={options} />;
  }

  // ---------- BAR ----------
  if (chart_type === "bar") {
    const categories = result_data.map((d) => d.product_name);
    const seriesData = result_data.map((d) => Number(d.total));

    const options = {
      chart: { type: "bar" },
      title: { text: title },
      xAxis: { categories },
      yAxis: { title: { text: "Total" } },
      series: [
        {
          name: title,
          data: seriesData,
          colorByPoint: true,
        },
      ],
    };

    return <HighchartsReact highcharts={Highcharts} options={options} />;
  }

  return null;
};

export default InsightChart;
