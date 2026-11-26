import React from 'react';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';

const DataTable = ({ columns, data, loading, emptyMessage = 'No data found', onRowClick }) => {
  if (loading) return <LoadingSpinner />;

  if (!data || data.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-100 dark:border-slate-800">
      <table className="min-w-full divide-y divide-gray-100 dark:divide-slate-800">
        <thead className="bg-gray-50 dark:bg-slate-800/70">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-slate-900 divide-y divide-gray-100 dark:divide-slate-800">
          {data.map((row, rowIdx) => (
            <tr
              key={row._id || rowIdx}
              className={`hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
              onClick={() => onRowClick && onRowClick(row)}
            >
              {columns.map((col) => (
                <td key={col.key} className="px-6 py-4 text-sm text-gray-700 dark:text-slate-200 whitespace-nowrap">
                  {col.render ? col.render(row[col.key], row) : row[col.key] ?? '--'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
