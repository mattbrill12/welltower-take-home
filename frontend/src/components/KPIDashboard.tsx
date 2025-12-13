import React from 'react';
import { RentRollRecord, Property } from '../store/rentRollStore';

interface KPIDashboardProps {
  data: RentRollRecord[];
  properties: Property[];
  selectedDate: string;
}

export default function KPIDashboard({ data, properties, selectedDate }: KPIDashboardProps) {
  // Calculate average rent by property
  const calculateAverageRentByProperty = () => {
    const propertyRents: { [key: number]: { total: number; count: number; name: string } } = {};

    data.forEach(record => {
      if (!propertyRents[record.property_id]) {
        propertyRents[record.property_id] = { total: 0, count: 0, name: record.property_name };
      }
      if (record.monthly_rent > 0) {
        propertyRents[record.property_id].total += record.monthly_rent;
        propertyRents[record.property_id].count += 1;
      }
    });

    return Object.values(propertyRents).map(p => ({
      avg: p.count > 0 ? Math.round(p.total / p.count) : 0,
      name: p.name,
    }));
  };

  // Calculate occupancy rate by property
  const calculateOccupancyByProperty = () => {
    const propertyOccupancy: { [key: number]: { occupied: number; total: number; name: string } } = {};

    data.forEach(record => {
      if (!propertyOccupancy[record.property_id]) {
        propertyOccupancy[record.property_id] = { occupied: 0, total: 0, name: record.property_name };
      }
      propertyOccupancy[record.property_id].total += 1;
      if (record.resident_id) {
        propertyOccupancy[record.property_id].occupied += 1;
      }
    });

    return Object.values(propertyOccupancy).map(p => ({
      rate: p.total > 0 ? Math.round((p.occupied / p.total) * 100) : 0,
      name: p.name,
      occupied: p.occupied,
      total: p.total,
    }));
  };

  // Calculate total occupied units
  const totalOccupied = data.filter(r => r.resident_id).length;
  const totalVacant = data.filter(r => !r.resident_id).length;

  const averageRents = calculateAverageRentByProperty();
  const occupancyRates = calculateOccupancyByProperty();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-1">📊 KPI Dashboard</h2>
          <p className="text-slate-600">Showing data for {selectedDate}</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-md p-6 border-l-4 border-green-600 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-700 text-sm font-semibold">Occupied Units</p>
              <p className="text-4xl font-bold text-green-900 mt-2">{totalOccupied}</p>
            </div>
            <div className="text-5xl">👥</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg shadow-md p-6 border-l-4 border-amber-600 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-700 text-sm font-semibold">Vacant Units</p>
              <p className="text-4xl font-bold text-amber-900 mt-2">{totalVacant}</p>
            </div>
            <div className="text-5xl">📭</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-md p-6 border-l-4 border-blue-600 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-700 text-sm font-semibold">Total Revenue</p>
              <p className="text-4xl font-bold text-blue-900 mt-2">
                ${data.reduce((sum, r) => sum + r.monthly_rent, 0).toLocaleString()}
              </p>
            </div>
            <div className="text-5xl">💰</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow-md p-6 border-l-4 border-purple-600 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-700 text-sm font-semibold">Overall Occupancy</p>
              <p className="text-4xl font-bold text-purple-900 mt-2">
                {totalOccupied + totalVacant > 0
                  ? Math.round((totalOccupied / (totalOccupied + totalVacant)) * 100)
                  : 0}%
              </p>
            </div>
            <div className="text-5xl">📊</div>
          </div>
        </div>
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Average Rent by Property */}
        <div className="bg-white rounded-lg shadow-md p-6 border-t-4 border-blue-500">
          <h3 className="text-xl font-bold text-slate-900 mb-5 flex items-center gap-2">
            💵 Average Rent by Property
          </h3>
          <div className="space-y-4">
            {averageRents.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center pb-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 px-2 py-1 rounded transition-colors">
                <span className="text-slate-700 font-medium">{item.name}</span>
                <span className="text-lg font-bold text-blue-600">${item.avg.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Occupancy by Property */}
        <div className="bg-white rounded-lg shadow-md p-6 border-t-4 border-green-500">
          <h3 className="text-xl font-bold text-slate-900 mb-5 flex items-center gap-2">
            📈 Occupancy Rate by Property
          </h3>
          <div className="space-y-5">
            {occupancyRates.map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-700 font-medium">{item.name}</span>
                  <span className="text-lg font-bold text-green-600">{item.rate}%</span>
                </div>
                <div className="w-full bg-gradient-to-r from-slate-200 to-slate-100 rounded-full h-3 overflow-hidden shadow-sm">
                  <div
                    className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${item.rate}%` }}
                  ></div>
                </div>
                <div className="text-xs text-slate-600 mt-2 font-medium">
                  {item.occupied} of {item.total} units occupied
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
