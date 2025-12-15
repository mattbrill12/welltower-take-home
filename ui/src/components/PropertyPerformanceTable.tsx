import React from 'react';
import { KPI } from '../types';
import { Building } from 'lucide-react';

interface PropertyPerformanceTableProps {
    data: KPI[] | null;
}

const PropertyPerformanceTable: React.FC<PropertyPerformanceTableProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return null; // Or a specific empty state
    }

    // Sort by occupancy or revenue by default? Let's sort by name for now, or occupancy descending.
    const sortedData = [...data].sort((a, b) => parseFloat(b.occupancy_rate) - parseFloat(a.occupancy_rate));

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in duration-700 delay-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-semibold text-slate-900">Property Performance</h3>
                    <p className="text-sm text-slate-500 mt-1">Detailed breakdown of key metrics by property.</p>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg">
                    <Building className="w-5 h-5 text-slate-400" />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4">Property Name</th>
                            <th className="px-6 py-4 text-center">Occupancy Rate</th>
                            <th className="px-6 py-4 text-right">Avg Rent</th>
                            <th className="px-6 py-4 text-center">Total Units</th>
                            <th className="px-6 py-4 text-center">Occupied</th>
                            <th className="px-6 py-4 text-right">Total Revenue (Est)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {sortedData.map((prop) => {
                            const occupancy = parseFloat(prop.occupancy_rate);
                            const revenue = prop.occupied_units * prop.average_rent; // Approximation based on avg

                            // Color code occupancy
                            let occColor = "text-green-600";
                            if (occupancy < 80) occColor = "text-red-600";
                            else if (occupancy < 90) occColor = "text-amber-600";

                            return (
                                <tr key={prop.property_id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-900">
                                        {prop.property_name}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`inline-flex items-center font-bold ${occColor}`}>
                                            {occupancy.toFixed(1)}%
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right text-slate-600">
                                        ${prop.average_rent.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                                    </td>
                                    <td className="px-6 py-4 text-center text-slate-600">
                                        {prop.total_units}
                                    </td>
                                    <td className="px-6 py-4 text-center text-slate-600">
                                        {prop.occupied_units}
                                    </td>
                                    <td className="px-6 py-4 text-right font-medium text-slate-900">
                                        ${revenue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PropertyPerformanceTable;
