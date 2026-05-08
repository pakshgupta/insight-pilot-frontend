// GlobalLoader.jsx

const GlobalLoader = ({
  text = "Generating AI Insights...",
  subText = "Analyzing datasets and building visualizations",
}) => {
  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex items-center justify-center px-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl">
        {/* Top Gradient Glow */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 animate-pulse" />

        <div className="p-8">
          {/* Animated Icon */}
          <div className="flex justify-center">
            <div className="relative h-20 w-20">
              {/* Outer Ring */}
              <div className="absolute inset-0 rounded-full border-4 border-blue-100" />

              {/* Spinning Ring */}
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-600 border-r-violet-500 animate-spin" />

              {/* Inner Pulse */}
              <div className="absolute inset-4 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 animate-pulse" />
            </div>
          </div>

          {/* Content */}
          <div className="mt-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900">{text}</h2>

            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              {subText}
            </p>
          </div>

          {/* Progress Bars */}
          <div className="mt-8 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Processing Dataset</span>
                <span>AI Engine</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-blue-500 to-violet-500" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Generating Charts</span>
                <span>Visualization</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-violet-500 to-cyan-500"
                  style={{
                    animationDelay: "300ms",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Bottom Loading Dots */}
          <div className="mt-8 flex items-center justify-center gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-bounce"
                style={{
                  animationDelay: `${i * 150}ms`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalLoader;
