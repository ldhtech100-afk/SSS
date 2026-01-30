import React from 'react';

interface StatsTableProps {
  title: string;
  data: { label: string; value: number }[];
  colLabel?: string;
  colValue?: string;
}

export function StatsTable({ title, data, colLabel = "Name", colValue = "Count" }: StatsTableProps) {
  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      </div>
      <div className="p-0">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3">{colLabel}</th>
              <th scope="col" className="px-6 py-3 text-right">{colValue}</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={2} className="px-6 py-4 text-center text-gray-400">No data available</td>
              </tr>
            ) : (
              data.map((item, index) => (
                <tr key={index} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900 truncate max-w-[200px]" title={item.label}>
                    {item.label}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {item.value}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
