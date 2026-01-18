export const formatChartData = (data, chartType) => {
  if (!data || data.length === 0) return null;

  switch (chartType) {
    case "line":
    case "bar":
      // Assume data is array of [label, value] pairs
      return data.map((item) => ({
        label: Array.isArray(item)
          ? item[0]
          : item.date || item.label || item.category,
        value: Array.isArray(item) ? item[1] : item.value || item.total,
      }));

    case "pie":
      return data.map((item) => ({
        name: item.category || item.label || item.name,
        value: item.value || item.total,
      }));

    case "metric":
      return {
        value: data[0]?.value || data[0]?.[0],
        label: data[0]?.label || "Total",
      };

    default:
      return data;
  }
};

export const inferChartType = (data, columnCount) => {
  if (!data || data.length === 0) return "table";

  // Single value = metric
  if (data.length === 1 && columnCount === 1) return "metric";

  // Time series (date in first column)
  const firstItem = data[0];
  const firstValue = Array.isArray(firstItem)
    ? firstItem[0]
    : Object.values(firstItem)[0];

  if (typeof firstValue === "string" && /\d{4}-\d{2}-\d{2}/.test(firstValue)) {
    return "line";
  }

  // Categorical data with < 10 items = pie chart
  if (data.length <= 10) return "pie";

  // Otherwise bar chart
  return "bar";
};
