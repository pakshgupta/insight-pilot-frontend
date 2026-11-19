import Highcharts from "highcharts";

// One calm, consistent look for every chart in the app (answers + overview).
// Validated with the dataviz palette checker (light, #fff surface): lightness
// band, chroma floor, CVD and normal-vision separation all pass. Slot 1 was
// #0E7C66, which failed the chroma floor (read as gray next to the others).
// Amber/cyan/olive sit under 3:1 contrast, so every chart keeps tooltips and a
// table view.
export const CHART_COLORS = [
  "#00876A",
  "#E2A33B",
  "#4C6EF5",
  "#D9534F",
  "#8E6BBF",
  "#2BA5B8",
  "#9AA84B",
  "#C2578F",
];

const FONT = "Inter, ui-sans-serif, system-ui, sans-serif";
const MUTED = "#8A8F98";

Highcharts.setOptions({
  colors: CHART_COLORS,
  credits: { enabled: false },
  chart: {
    backgroundColor: "transparent",
    style: { fontFamily: FONT },
    spacing: [12, 8, 8, 8],
    animation: { duration: 450 },
  },
  title: {
    align: "left",
    style: { fontSize: "14px", fontWeight: "600", color: "#14161A" },
  },
  subtitle: { align: "left", style: { color: MUTED, fontSize: "12px" } },
  xAxis: {
    lineColor: "#E8E6E1",
    tickColor: "#E8E6E1",
    labels: { style: { color: MUTED, fontSize: "11px" } },
  },
  yAxis: {
    gridLineColor: "#EFEDE8",
    gridLineDashStyle: "Dash",
    title: { text: null },
    labels: { style: { color: MUTED, fontSize: "11px" } },
  },
  legend: {
    itemStyle: { color: "#4B5058", fontWeight: "500", fontSize: "12px" },
    itemHoverStyle: { color: "#14161A" },
  },
  tooltip: {
    backgroundColor: "#14161A",
    borderWidth: 0,
    borderRadius: 10,
    shadow: false,
    style: { color: "#FFFFFF", fontSize: "12px" },
    useHTML: false,
  },
  plotOptions: {
    series: { animation: { duration: 450 } },
    column: { borderRadius: 4, borderWidth: 0, pointPadding: 0.08 },
    bar: { borderRadius: 4, borderWidth: 0, pointPadding: 0.08 },
    line: { lineWidth: 2.5, marker: { radius: 3.5 } },
    spline: { lineWidth: 2.5 },
    area: { lineWidth: 2.5, fillOpacity: 0.12 },
    pie: {
      borderWidth: 2,
      borderColor: "#FFFFFF",
      dataLabels: { style: { fontWeight: "500", textOutline: "none" } },
    },
  },
});

export default Highcharts;
