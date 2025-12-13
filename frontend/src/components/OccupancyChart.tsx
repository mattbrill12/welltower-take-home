import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { RentRollRecord, Property } from '../store/rentRollStore';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface OccupancyChartProps {
  rentRollData: RentRollRecord[];
  properties: Property[];
  selectedPropertyId?: number | null;
}

export default function OccupancyChart({
  rentRollData,
  properties,
  selectedPropertyId
}: OccupancyChartProps) {
  // Calculate occupancy data over time
  const calculateOccupancyByDate = () => {
    if (rentRollData.length === 0) return { dates: [], occupancyByProperty: {} };

    // Group data by date
    const occupiedByDateAndProp: { [date: string]: { [propId: number]: number } } = {};
    const totalByDateAndProp: { [date: string]: { [propId: number]: number } } = {};

    rentRollData.forEach(record => {
      const date = record.date;
      const propId = record.property_id;

      if (!occupiedByDateAndProp[date]) {
        occupiedByDateAndProp[date] = {};
      }
      if (!totalByDateAndProp[date]) {
        totalByDateAndProp[date] = {};
      }

      if (!occupiedByDateAndProp[date][propId]) {
        occupiedByDateAndProp[date][propId] = 0;
      }
      if (!totalByDateAndProp[date][propId]) {
        totalByDateAndProp[date][propId] = 0;
      }

      // Count all units
      totalByDateAndProp[date][propId]++;

      // Count occupied units
      if (record.resident_id) {
        occupiedByDateAndProp[date][propId]++;
      }
    });

    const dates = Object.keys(occupiedByDateAndProp).sort();

    // Calculate occupancy rates
    const occupancyByProperty: { [propId: number]: number[] } = {};
    properties.forEach(prop => {
      occupancyByProperty[prop.property_id] = dates.map(date => {
        const occupied = occupiedByDateAndProp[date][prop.property_id] || 0;
        const total = totalByDateAndProp[date][prop.property_id] || 1;
        return total > 0 ? Math.round((occupied / total) * 100) : 0;
      });
    });

    return { dates, occupancyByProperty };
  };

  const { dates, occupancyByProperty } = calculateOccupancyByDate();

  if (dates.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <p className="text-slate-600">No data available</p>
      </div>
    );
  }

  // Filter to selected property or show all
  const propertiesToShow = selectedPropertyId
    ? properties.filter(p => p.property_id === selectedPropertyId)
    : properties;

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const datasets = propertiesToShow.map((prop, idx) => ({
    label: prop.property_name,
    data: occupancyByProperty[prop.property_id] || [],
    borderColor: colors[idx % colors.length],
    backgroundColor: colors[idx % colors.length] + '20',
    fill: true,
    tension: 0.4,
    pointRadius: 4,
    pointHoverRadius: 6,
    pointBackgroundColor: colors[idx % colors.length],
    pointBorderColor: '#fff',
    pointBorderWidth: 2,
  }));

  const chartData = {
    labels: dates,
    datasets
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: { size: 12, weight: 'bold' }
        }
      },
      title: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: function(value: any) {
            return value + '%';
          },
          font: { size: 11 }
        },
        title: {
          display: true,
          text: 'Occupancy Rate (%)',
          font: { weight: 'bold' }
        },
        grid: {
          drawBorder: false,
          color: 'rgba(0, 0, 0, 0.05)'
        }
      },
      x: {
        grid: {
          display: false,
          drawBorder: false
        },
        ticks: {
          font: { size: 10 }
        }
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          📈 Occupancy Trend Over Time
        </h3>
        <p className="text-slate-600 mt-2">
          {selectedPropertyId
            ? `Showing trend for selected property`
            : `Showing trends for all properties (90-day period)`}
        </p>
      </div>

      <div className="h-96">
        <Line data={chartData} options={options} />
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
        <p className="text-sm text-blue-900">
          💡 <strong>Tip:</strong> Hover over the chart to see exact occupancy rates for each date.
        </p>
      </div>
    </div>
  );
}
