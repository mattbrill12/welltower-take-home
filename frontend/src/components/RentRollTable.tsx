import React from 'react';
import { RentRollRecord } from '../store/rentRollStore';

interface RentRollTableProps {
  data: RentRollRecord[];
  loading?: boolean;
}

export default function RentRollTable({ data, loading }: RentRollTableProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6 text-center text-slate-600">
        No rent roll data available
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-100 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Date</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Property</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Unit</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Resident</th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Monthly Rent</th>
              <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.map((record, idx) => (
              <tr key={idx} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 text-sm text-slate-600">{record.date}</td>
                <td className="px-6 py-4 text-sm font-medium text-slate-900">{record.property_name}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{record.unit_number}</td>
                <td className="px-6 py-4 text-sm text-slate-600">
                  {record.resident_name || '-'}
                </td>
                <td className="px-6 py-4 text-sm text-right text-slate-900 font-medium">
                  ${record.monthly_rent.toLocaleString()}
                </td>
                <td className="px-6 py-4 text-center text-sm">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                      record.resident_id
                        ? 'bg-green-100 text-green-800'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {record.resident_id ? 'Occupied' : 'Vacant'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
