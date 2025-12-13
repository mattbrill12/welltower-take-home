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
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">KPI Dashboard</h2>
        <p className="text-slate-600">Date: {selectedDate}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Occupied Units</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{totalOccupied}</p>
            </div>
            <div className="text-4xl text-green-600">👥</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Vacant Units</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{totalVacant}</p>
            </div>
            <div className="text-4xl text-orange-600">📭</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Total Revenue</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                ${data.reduce((sum, r) => sum + r.monthly_rent, 0).toLocaleString()}
              </p>
            </div>
            <div className="text-4xl text-blue-600">💰</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Overall Occupancy</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {totalOccupied + totalVacant > 0
                  ? Math.round((totalOccupied / (totalOccupied + totalVacant)) * 100)
                  : 0}%
              </p>
            </div>
            <div className="text-4xl text-purple-600">📊</div>
          </div>
        </div>
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Average Rent by Property */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Average Rent by Property</h3>
          <div className="space-y-3">
            {averageRents.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center pb-3 border-b border-slate-200 last:border-0">
                <span className="text-slate-600">{item.name}</span>
                <span className="text-lg font-semibold text-slate-900">${item.avg.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Occupancy by Property */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Occupancy Rate by Property</h3>
          <div className="space-y-4">
            {occupancyRates.map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-600">{item.name}</span>
                  <span className="text-lg font-semibold text-slate-900">{item.rate}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all"
                    style={{ width: `${item.rate}%` }}
                  ></div>
                </div>
                <div className="text-xs text-slate-500 mt-1">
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
