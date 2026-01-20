const MetricBox = ({ label, value, highlight = false }) => {
  return (
    <div
      style={{
        background: highlight ? "#f8fafc" : "#ffffff",
        borderRadius: "10px",
        padding: "14px",
        border: "1px solid #e2e8f0",
      }}
    >
      <div
        style={{
          fontSize: "12px",
          color: "#64748b",
          marginBottom: "6px",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: "20px",
          fontWeight: 600,
          color: "#0f172a",
        }}
      >
        {value}
      </div>
    </div>
  );
};

const formatValue = (value, metadata) => {
  if (value == null) return "—";

  // Monetary formatting
  if (metadata?.isMonetary) {
    return `₹${Number(value).toLocaleString("en-IN")}`;
  }

  return Number(value).toLocaleString();
};

const KPIGridCard = ({ insight }) => {
  const data = insight.result_data;
  const meta = insight.metadata || {};

  if (!data) return null;

  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: "14px",
        padding: "20px",
        marginBottom: "24px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: "16px" }}>
        <h3
          style={{
            fontSize: "17px",
            fontWeight: 600,
            marginBottom: "4px",
          }}
        >
          {insight.title}
        </h3>
        <p style={{ fontSize: "13px", color: "#64748b" }}>
          {insight.description}
        </p>
      </div>

      {/* KPI Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "14px",
        }}
      >
        <MetricBox
          label="Total"
          value={formatValue(data.total, meta)}
          highlight
        />
        <MetricBox label="Average" value={formatValue(data.average, meta)} />
        <MetricBox label="Minimum" value={formatValue(data.minimum, meta)} />
        <MetricBox label="Maximum" value={formatValue(data.maximum, meta)} />
        <MetricBox
          label="Records"
          value={Number(data.record_count).toLocaleString()}
        />
      </div>
    </div>
  );
};

export default KPIGridCard;
