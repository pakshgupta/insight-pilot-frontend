const StatItem = ({ label, value }) => {
  return (
    <div
      style={{
        background: "#f1f5f9",
        borderRadius: "8px",
        padding: "12px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontSize: "20px",
          fontWeight: 600,
          color: "#0f172a",
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: "12px",
          color: "#64748b",
          marginTop: "4px",
        }}
      >
        {label}
      </div>
    </div>
  );
};

const DatasetOverview = ({ insight }) => {
  const data = insight.result_data;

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
        <h2
          style={{
            fontSize: "18px",
            fontWeight: 600,
            marginBottom: "4px",
          }}
        >
          {insight.title}
        </h2>
        <p style={{ fontSize: "13px", color: "#64748b" }}>
          {insight.description}
        </p>
      </div>

      {/* Stats Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "12px",
        }}
      >
        <StatItem label="Total Rows" value={data.totalRows} />
        <StatItem label="Total Columns" value={data.totalColumns} />
        <StatItem label="Numeric Columns" value={data.numericColumns} />
        <StatItem label="Category Columns" value={data.categoryColumns} />
        <StatItem label="Date Columns" value={data.dateColumns} />
        <StatItem label="Dataset Type" value={data.datasetType} />
      </div>
    </div>
  );
};

export default DatasetOverview;
