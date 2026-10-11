import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useMemo } from "react";
import { formatCompact, formatNumber } from "../../utils/format";

function buildOptions(type, answer, height) {
  const isPie = type === "pie";
  const series =
    answer.extraSeries ??
    [
      {
        name: answer.columns[1] ?? "Value",
        data: answer.rows.map((r) => [String(r[0]), Number(r[1])]),
      },
    ];

  return {
    chart: { type, height, spacingTop: 16 },
    title: { text: undefined },
    legend: { enabled: series.length > 1 || isPie, align: "left" },
    xAxis: isPie
      ? undefined
      : {
          type: "category",
          crosshair: true,
          labels: { autoRotation: [-35, -60], style: { textOverflow: "ellipsis" } },
        },
    yAxis: isPie
      ? undefined
      : {
          labels: { formatter() { return formatCompact(this.value); } },
        },
    tooltip: {
      formatter() {
        const name = this.key ?? this.point?.name ?? this.x;
        const label = series.length > 1 ? `${this.series.name} · ` : "";
        return `<span style="opacity:.7">${name}</span><br/><b>${label}${formatNumber(this.y)}</b>`;
      },
    },
    plotOptions: isPie
      ? {
          pie: {
            innerSize: "58%",
            dataLabels: {
              enabled: answer.rows.length <= 8,
              format: "{point.name}",
              distance: 14,
            },
            showInLegend: true,
          },
        }
      : { series: { dataLabels: { enabled: false } } },
    series: isPie
      ? [
          {
            name: series[0].name,
            data: series[0].data.map(([name, y]) => ({ name, y })),
          },
        ]
      : series,
  };
}

export default function AnswerChart({ type, answer, height = 320 }) {
  const options = useMemo(
    () => buildOptions(type, answer, height),
    [type, answer, height],
  );

  return (
    <HighchartsReact
      highcharts={Highcharts}
      options={options}
      containerProps={{ style: { width: "100%" } }}
    />
  );
}
