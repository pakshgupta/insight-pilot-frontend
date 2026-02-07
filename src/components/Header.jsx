import { BarChart3, Loader2, Upload } from "lucide-react";
import { useNavigate } from "react-router";
import { useAuthContext } from "../contexts/AuthContext";

const Header = ({ isUploading, handleFileUpload }) => {
  const navigate = useNavigate();
  const { setUser } = useAuthContext();
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("insightpilot_user");
    navigate("/");
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                InsightPilot
              </h1>
              <p className="text-xs text-gray-500">AI-Powered Analytics</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="cursor-pointer">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isUploading}
              />
              <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 hover:scale-105">
                {isUploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
                <span className="font-medium">
                  {isUploading ? "Uploading..." : "Upload CSV"}
                </span>
              </div>
            </label>

            <button
              onClick={handleLogout}
              className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
