// c:\Users\hp\Desktop\S2creation\frontend\src\components\shared\Table.jsx
import React from 'react';

const Table = ({ columns, data, onRowClick, emptyMessage = "No data available." }) => {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-border glass-card">
      <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="bg-card-bg/80 border-b border-border text-text-muted">
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="px-6 py-4 font-medium tracking-wider">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-8 text-center text-text-muted">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr 
                key={row.id || i} 
                className={`transition-colors hover:bg-white/5 ${onRowClick ? 'cursor-pointer' : ''}`}
                onClick={() => onRowClick && onRowClick(row)}
              >
                {columns.map((col, j) => (
                  <td key={j} className="px-6 py-4 text-text-light">
                    {col.render ? col.render(row) : row[col.accessor]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
