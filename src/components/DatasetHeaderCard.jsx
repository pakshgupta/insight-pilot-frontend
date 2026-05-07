import { BarChart3, Calendar, Rows3, TrendingUp } from "lucide-react";

const DatasetHeaderCard = ({ selectedDataset }) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-gray-200/60 bg-white shadow-lg shadow-gray-200/40">
      {/* Gradient background accent */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-indigo-600/5 to-purple-600/5" />

      {/* Decorative gradient orbs */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-blue-400/20 to-indigo-500/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-gradient-to-br from-purple-400/20 to-pink-500/20 rounded-full blur-3xl" />

      <div className="relative px-8 py-6">
        <div className="flex items-start justify-between">
          {/* Left section - Title and description */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 leading-tight">
                  {selectedDataset.name}
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">Active Dataset</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Total Rows */}
          <div className="group relative bg-white/60 backdrop-blur-sm border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-blue-300 transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 group-hover:from-blue-100 group-hover:to-indigo-100 transition-colors">
                <Rows3 className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Total Rows
                </p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">
                  {selectedDataset.rowCount?.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Primary Metric */}
          {selectedDataset.primaryMetric && (
            <div className="group relative bg-white/60 backdrop-blur-sm border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-purple-300 transition-all duration-300">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 group-hover:from-purple-100 group-hover:to-pink-100 transition-colors">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Primary Metric
                  </p>
                  <p className="text-lg font-bold text-gray-900 mt-0.5 truncate">
                    {selectedDataset.primaryMetric}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Status / Additional Info */}
          <div className="group relative bg-white/60 backdrop-blur-sm border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-emerald-300 transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50 group-hover:from-emerald-100 group-hover:to-teal-100 transition-colors">
                <Calendar className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Status
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-100 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                    <span className="text-xs font-bold text-emerald-700">
                      {selectedDataset.status || "Ready"}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DatasetHeaderCard;
