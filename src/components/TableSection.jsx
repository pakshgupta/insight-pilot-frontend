import { useState } from "react";

function TableSection({ table }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(!open)} className="text-sm text-blue-600">
        {open ? "Hide details" : "Show table"}
      </button>

      {open && (
        <table className="mt-4 w-full text-sm border">
          <thead>
            <tr>
              {table.columns.map((col) => (
                <th key={col} className="border px-2 py-1">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j} className="border px-2 py-1">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default TableSection;
