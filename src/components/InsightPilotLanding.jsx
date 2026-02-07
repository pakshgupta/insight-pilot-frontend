import { useNavigate } from "react-router-dom";

export default function InsightPilotLanding() {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate("/login");
  };
  return (
    <div className="bg-[#F7F9FB] text-[#0A0A0B] min-h-screen font-sans">
      {/* NAVBAR */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <h1 className="text-xl font-semibold tracking-wide">InsightPilot</h1>
        <div className="hidden md:flex items-center gap-8 text-sm text-gray-600">
          <a href="#features" className="hover:text-[#0A0A0B] transition">
            Features
          </a>
          <a href="#how" className="hover:text-[#0A0A0B] transition">
            How it Works
          </a>
          <button
            className="bg-white text-black px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-200 transition"
            onClick={handleClick}
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* HERO SECTION WITH LOOP VIDEO */}
      <section className="relative flex items-center justify-center text-center px-6 py-28 overflow-hidden">
        {/* Background Video */}
        <video
          className="absolute inset-0 w-full h-full object-cover"
          src="https://res.cloudinary.com/dczeih72t/video/upload/v1770400830/Animation_goals__1080p_202601281618_xr9br4.mp4" // 🔁 Replace with your Cloudinary URL
          autoPlay
          loop
          muted
          playsInline
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px]" />

        {/* Hero Content */}
        <div className="relative max-w-4xl">
          <h2 className="text-4xl md:text-6xl font-semibold leading-tight tracking-tight">
            Ask Questions.
            <br />
            Get Charts.
            <br />
            Understand Your Business.
          </h2>

          <p className="mt-6 text-gray-600 text-lg max-w-2xl mx-auto">
            InsightPilot turns your structured data into conversational
            analytics dashboards — no SQL, no BI tools, no complexity.
          </p>

          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              className="bg-white text-black px-6 py-3 rounded-2xl font-medium hover:bg-gray-200 transition"
              onClick={handleClick}
            >
              Start Free Trial
            </button>
            {/* <button className="border border-gray-300 px-6 py-3 rounded-2xl font-medium hover:border-white transition">
              Watch Demo
            </button> */}
          </div>
        </div>
      </section>

      {/* PRODUCT PREVIEW STRIP */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-3 gap-8 items-center">
          <img
            src="https://res.cloudinary.com/dczeih72t/image/upload/v1770458907/ChatGPT_Image_Feb_6_2026_11_53_14_PM_rhsk5k.png"
            className="rounded-2xl shadow-lg border border-gray-200"
          />
          <img
            src="https://images.unsplash.com/photo-1460925895917-afdab827c52f"
            className="rounded-2xl shadow-lg border border-gray-200 md:-mt-10"
          />
          <img
            src="https://images.unsplash.com/photo-1559028012-481c04fa702d"
            className="rounded-2xl shadow-lg border border-gray-200"
          />
        </div>

        <p className="text-center text-gray-500 text-sm mt-10">
          Works with Stripe • Shopify • Razorpay • MySQL • Postgres • CSV
          Exports
        </p>
      </section>

      {/* FEATURES */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto">
          <h3 className="text-3xl font-semibold">
            Everything you need to talk to your data
          </h3>
          <p className="text-gray-500 mt-4">
            From natural language queries to anomaly detection — InsightPilot
            converts raw tables into decision‑ready insights.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-16">
          {features.map((f, i) => (
            <div
              key={i}
              className="bg-white backdrop-blur-xl border border-gray-200 rounded-2xl p-6 hover:border-gray-600 transition"
            >
              <div className="text-lg font-medium">{f.title}</div>
              <p className="text-gray-500 text-sm mt-3 leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="bg-white border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-3xl font-semibold">
              From data → decisions in seconds
            </h3>
          </div>

          <div className="grid md:grid-cols-3 gap-10 mt-16">
            {steps.map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-4xl font-semibold text-[#0A0A0B]/80">
                  0{i + 1}
                </div>
                <h4 className="mt-4 font-medium">{s.title}</h4>
                <p className="text-gray-500 text-sm mt-2">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SCREENSHOT SECTION */}
      {/* <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto">
          <h3 className="text-3xl font-semibold">
            Built for real business data
          </h3>
          <p className="text-gray-500 mt-4">
            Revenue trends, customer cohorts, payment analytics — all in one
            conversational interface.
          </p>
        </div>

        <div className="mt-16">
          <img
            src="https://images.unsplash.com/photo-1556157382-97eda2d62296"
            className="rounded-3xl shadow-2xl border border-gray-200"
          />
        </div>
      </section> */}

      {/* CTA */}
      <section className="max-w-4xl mx-auto text-center px-6 py-28">
        <h3 className="text-4xl font-semibold leading-tight">
          Stop building dashboards.
          <br />
          Start asking questions.
        </h3>

        <p className="text-gray-500 mt-6">
          Upload your data and get instant insights with AI‑powered analytics.
        </p>

        <button
          className="mt-10 bg-white text-black px-8 py-4 rounded-2xl font-medium hover:bg-gray-200 transition"
          onClick={handleClick}
        >
          Try InsightPilot Free
        </button>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-gray-200 py-10 text-center text-gray-500 text-sm">
        © {new Date().getFullYear()} InsightPilot. All rights reserved.
      </footer>
    </div>
  );
}

/* DATA */

const features = [
  {
    title: "Text → SQL Engine",
    desc: "Convert plain English questions into optimized SQL queries on your structured datasets.",
  },
  {
    title: "Instant Charts & Tables",
    desc: "Visualize answers with HighCharts — trends, comparisons, distributions, and more.",
  },
  {
    title: "Anomaly Detection",
    desc: "Automatically detect spikes, drops, and unusual business patterns.",
  },
  {
    title: "Root‑Cause Explanations",
    desc: "AI explains why metrics changed — not just what changed.",
  },
  {
    title: "CSV Support",
    desc: "Upload CSV exports instantly.",
  },
  {
    title: "ELI5 Mode",
    desc: "Explain insights in super‑simple language for non‑technical stakeholders.",
  },
];

const steps = [
  {
    title: "Upload Data",
    desc: "Upload CSVs securely.",
  },
  {
    title: "Ask Questions",
    desc: "Type business questions in plain English.",
  },
  {
    title: "Get Insights",
    desc: "Receive charts, tables, and AI explanations instantly.",
  },
];
