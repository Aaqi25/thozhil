import React from 'react';

export const Table = ({
  headers = [],
  data = [],
  loading = false,
  emptyMessage = 'No records yet.',
  renderRow,
  className = '',
}) => {
  return (
    <div className={`glass-card w-full overflow-x-auto rounded-card ${className}`}>
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="select-none border-b border-line bg-rail/70">
            {headers.map((header, idx) => (
              <th key={idx} className="px-5 py-3 text-[11px] font-medium text-muted">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="relative divide-y divide-line/70 text-body">
          {loading && (
            <tr>
              <td colSpan={headers.length} className="py-12">
                <div className="flex flex-col items-center justify-center gap-2.5">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand/25 border-t-brand" />
                  <span className="text-xs text-muted">Loading records</span>
                </div>
              </td>
            </tr>
          )}

          {!loading && data.length === 0 && (
            <tr>
              <td colSpan={headers.length} className="py-14 text-center text-muted">
                <span className="text-xs">{emptyMessage}</span>
              </td>
            </tr>
          )}

          {!loading && data.length > 0 && data.map((item, idx) => renderRow(item, idx))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
