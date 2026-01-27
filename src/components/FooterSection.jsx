import { useState } from "react";
import ExplainabilityPanel from "./ExplaniblityPannel";

function FooterActions({ explainability }) {
  const [explain, setExplain] = useState(false);

  return (
    <div className="flex gap-4 text-sm text-gray-600">
      <button>Why did this happen?</button>
      <button>Break down by ▾</button>
      <button>Download</button>
      <button onClick={() => setExplain(!explain)} className="ml-auto">
        Advanced
      </button>
      {explain && (
        <div className="absolute bottom-12 right-4 w-64 p-4 bg-white border rounded-lg shadow-lg">
          <h3 className="font-semibold mb-2">Advanced Options</h3>
          <ExplainabilityPanel
            open={explain}
            onClose={() => setExplain(false)}
            explainability={explainability}
          />
        </div>
      )}
    </div>
  );
}
export default FooterActions;
