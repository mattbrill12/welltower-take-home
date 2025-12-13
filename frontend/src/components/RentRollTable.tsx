import React from 'react';
import { RentRollRecord } from '../store/rentRollStore';

interface RentRollTableProps {
  data: RentRollRecord[];
  loading?: boolean;
}

export default function RentRollTable({ data, loading }: RentRollTableProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-12 text-center">
        <p className="text-slate-600 text-lg">No rent roll data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h2 className="text-2xl font-bold text-slate-900">📋 Rent Roll Data</h2>
        <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">{data.length} units</span>
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-600 to-blue-700">
                <th className="px-6 py-4 text-left text-sm font-bold text-white">Date</th>
                <th className="px-6 py-4 text-left text-sm font-bold text-white">Property</th>
                <th className="px-6 py-4 text-left text-sm font-bold text-white">Unit</th>
                <th className="px-6 py-4 text-left text-sm font-bold text-white">Resident</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-white">Monthly Rent</th>
                <th className="px-6 py-4 text-center text-sm font-bold text-white">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((record, idx) => (
                <tr key={idx} className={`hover:bg-slate-50 transition-colors ${
                  idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'
                }`}>
                  <td className="px-6 py-4 text-sm text-slate-700 font-medium">{record.date}</td>
                  <td className="px-6 py-4 text-sm text-slate-900 font-semibold">{record.property_name}</td>
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium">{record.unit_number}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {record.resident_name ? (
                      <span className="font-medium text-slate-900">{record.resident_name}</span>
                    ) : (
                      <span className="italic text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-right font-bold text-slate-900">
                    ${record.monthly_rent.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-center text-sm">
                    <span
                      className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        record.resident_id
                          ? 'bg-green-100 text-green-800 border border-green-300'
                          : 'bg-slate-100 text-slate-600 border border-slate-300'
                      }`}
                    >
                      {record.resident_id ? '✓ Occupied' : '○ Vacant'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-t border-slate-200">
          <p className="text-sm text-slate-600">
            Showing <span className="font-bold text-slate-900">{data.length}</span> units
          </p>
        </div>
      </div>
    </div>
  );
}
