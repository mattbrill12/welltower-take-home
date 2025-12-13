import React from 'react';
import { useRentRollStore, Property } from '../store/rentRollStore';

interface FiltersProps {
  dates: string[];
  properties: Property[];
}

export default function Filters({ dates, properties }: FiltersProps) {
  const { selectedDate, selectedPropertyId, setSelectedDate, setSelectedPropertyId } = useRentRollStore();

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">Filters</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Select Date</label>
          <select
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {dates.map(date => (
              <option key={date} value={date}>{date}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Select Property</label>
          <select
            value={selectedPropertyId || ''}
            onChange={(e) => setSelectedPropertyId(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Properties</option>
            {properties.map(prop => (
              <option key={prop.property_id} value={prop.property_id}>
                {prop.property_name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
