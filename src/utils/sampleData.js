// A small, realistic sales dataset so a new user can try the product without
// having a CSV to hand. Deterministic (seeded) so the demo is reproducible.

const REGIONS = ["North", "South", "East", "West"];
const PRODUCTS = [
  { name: "Aero Laptop", category: "Electronics", price: 899, cost: 640 },
  { name: "Pulse Earbuds", category: "Electronics", price: 129, cost: 61 },
  { name: "Vista Monitor", category: "Electronics", price: 349, cost: 238 },
  { name: "Ergo Chair", category: "Furniture", price: 249, cost: 151 },
  { name: "Lift Desk", category: "Furniture", price: 479, cost: 322 },
  { name: "Focus Notebook", category: "Stationery", price: 12, cost: 4 },
  { name: "Gel Pen Set", category: "Stationery", price: 9, cost: 3 },
];
const CHANNELS = ["Online", "Retail", "Partner"];

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSampleSalesCsv(rowCount = 480) {
  const rand = mulberry32(42);
  const start = new Date("2025-01-01T00:00:00Z");
  const lines = [
    "order_date,region,product,category,channel,units_sold,revenue,cost,profit",
  ];

  for (let i = 0; i < rowCount; i++) {
    const day = Math.floor((i / rowCount) * 330 + rand() * 4);
    const d = new Date(start.getTime() + day * 86400000);
    const month = d.getUTCMonth();
    const region = REGIONS[Math.floor(rand() * REGIONS.length)];
    const product = PRODUCTS[Math.floor(rand() * PRODUCTS.length)];
    const channel = CHANNELS[Math.floor(rand() * CHANNELS.length)];

    // Seasonality + a regional skew keep the answers interesting.
    const season = 1 + 0.35 * Math.sin(((month - 2) / 12) * Math.PI * 2);
    const regionBoost = region === "West" ? 1.25 : region === "South" ? 0.85 : 1;
    const units = Math.max(
      1,
      Math.round((1 + rand() * 9) * season * regionBoost),
    );
    const revenue = +(units * product.price * (0.95 + rand() * 0.1)).toFixed(2);
    const cost = +(units * product.cost).toFixed(2);
    const profit = +(revenue - cost).toFixed(2);

    lines.push(
      [
        d.toISOString().slice(0, 10),
        region,
        product.name,
        product.category,
        channel,
        units,
        revenue,
        cost,
        profit,
      ].join(","),
    );
  }
  return lines.join("\n");
}

export function createSampleSalesFile() {
  return new File([buildSampleSalesCsv()], "sample_sales_2025.csv", {
    type: "text/csv",
  });
}
