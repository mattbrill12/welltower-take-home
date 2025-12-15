import React from "react";
import {
    DollarSign,
    Percent,
    Building,
    UserCheck,
    UserPlus,
    UserMinus,
    TrendingUp,
    TrendingDown,
    Minus,
    CheckCircle2,
    AlertTriangle
} from "lucide-react";
import { KPI, MovementData } from "../types";

interface KPIDashboardProps {
    kpiData: KPI[] | null;
    movementsData: MovementData[] | null;
}

const KPIDashboard: React.FC<KPIDashboardProps> = ({ kpiData, movementsData }) => {
    if (!kpiData || kpiData.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-8 text-center text-slate-500">
                No KPI data available. Please select a date range.
            </div>
        );
    }

    const kpiArray = kpiData;

    // Calculate overall metrics
    const avgRentAll =
        kpiArray.length > 0
            ? Math.round(
                kpiArray.reduce((sum, k) => sum + k.average_rent, 0) /
                kpiArray.length,
            )
            : 0;

    const avgOccupancy =
        kpiArray.length > 0
            ? (
                kpiArray.reduce((sum, k) => {
                    const percent = parseFloat(k.occupancy_rate);
                    return sum + percent;
                }, 0) / kpiArray.length
            ).toFixed(2)
            : "0.00";

    const totalUnits = kpiArray.reduce((sum, k) => sum + k.total_units, 0);
    const totalOccupiedUnits = kpiArray.reduce(
        (sum, k) => sum + k.occupied_units,
        0,
    );

    const totalMoveIns = movementsData ? movementsData.reduce((sum, m) => sum + m.moveIns, 0) : 0;
    const totalMoveOuts = movementsData ? movementsData.reduce((sum, m) => sum + m.moveOuts, 0) : 0;

    return (
        <div>
            {/* Overall Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-6 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                                Portfolio Average Rent
                            </div>
                            <div className="text-3xl font-bold text-blue-600 mt-2">
                                ${avgRentAll.toLocaleString()}
                            </div>
                            <div className="text-xs text-slate-500 mt-2">
                                across all properties
                            </div>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <DollarSign className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                                Avg Occupancy Rate
                            </div>
                            <div className="text-3xl font-bold text-blue-600 mt-2">
                                {avgOccupancy}%
                            </div>
                            <div className="text-xs text-slate-500 mt-2">portfolio-wide</div>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <Percent className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                                Total Units
                            </div>
                            <div className="text-3xl font-bold text-slate-900 mt-2">
                                {totalUnits}
                            </div>
                            <div className="text-xs text-slate-500 mt-2">across properties</div>
                        </div>
                        <div className="p-2 bg-slate-100 rounded-lg">
                            <Building className="w-6 h-6 text-slate-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                                Total Occupied
                            </div>
                            <div className="text-3xl font-bold text-green-600 mt-2">
                                {totalOccupiedUnits}
                            </div>
                            <div className="text-xs text-slate-500 mt-2">
                                {totalUnits > 0
                                    ? ((totalOccupiedUnits / totalUnits) * 100).toFixed(1)
                                    : "0"}
                                % of portfolio
                            </div>
                        </div>
                        <div className="p-2 bg-green-50 rounded-lg">
                            <UserCheck className="w-6 h-6 text-green-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                                Total Move-Ins
                            </div>
                            <div className="text-3xl font-bold text-green-600 mt-2">
                                {totalMoveIns}
                            </div>
                            <div className="text-xs text-slate-500 mt-2">this month</div>
                        </div>
                        <div className="p-2 bg-green-50 rounded-lg">
                            <UserPlus className="w-6 h-6 text-green-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                                Total Move-Outs
                            </div>
                            <div className="text-3xl font-bold text-red-600 mt-2">
                                {totalMoveOuts}
                            </div>
                            <div className="text-xs text-slate-500 mt-2">this month</div>
                        </div>
                        <div className="p-2 bg-red-50 rounded-lg">
                            <UserMinus className="w-6 h-6 text-red-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Property Details Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Property Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Total Units
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Occupied Units
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Occupancy Rate
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Move Ins
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Move Outs
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Average Rent
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {kpiArray.map((kpi) => (
                                <tr
                                    key={kpi.property_id}
                                    className="border-b border-slate-200 hover:bg-slate-50 transition-colors"
                                >
                                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                                        {kpi.property_name}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 text-center">
                                        {kpi.total_units}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 text-center">
                                        <span className="font-semibold text-green-600">
                                            {kpi.occupied_units}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 text-center">
                                        <span className="font-semibold text-green-600">
                                            {movementsData?.find(m => m.property_id === kpi.property_id)?.moveIns || 0}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 text-center">
                                        <span className="font-semibold text-red-600">
                                            {movementsData?.find(m => m.property_id === kpi.property_id)?.moveOuts || 0}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 text-center">
                                        <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded font-semibold">
                                            {kpi.occupancy_rate}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-right text-slate-900 font-semibold">
                                        ${kpi.average_rent.toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* KPI Insights */}
            <div>
                <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                    <TrendingUp className="w-6 h-6 mr-2 text-blue-600" />
                    Key Insights
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {kpiArray.map((kpi) => {
                        const occupancyPercent = parseFloat(kpi.occupancy_rate);
                        let trend = <Minus className="w-5 h-5" />;
                        let trendColor = "text-slate-600";

                        if (occupancyPercent > 90) {
                            trend = <TrendingUp className="w-5 h-5" />;
                            trendColor = "text-green-600";
                        } else if (occupancyPercent < 70) {
                            trend = <TrendingDown className="w-5 h-5" />;
                            trendColor = "text-red-600";
                        }

                        return (
                            <div
                                key={kpi.property_id}
                                className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-600"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <h4 className="text-lg font-semibold text-slate-900">
                                        {kpi.property_name}
                                    </h4>
                                    <span className={`font-bold ${trendColor}`}>
                                        {trend}
                                    </span>
                                </div>
                                <div className="space-y-3">
                                    <p className="text-sm text-slate-600">
                                        <strong className="text-slate-900">Occupancy:</strong>{" "}
                                        {kpi.occupancy_rate}
                                    </p>
                                    <p className="text-sm text-slate-600">
                                        <strong className="text-slate-900">Avg Rent:</strong> $
                                        {kpi.average_rent.toLocaleString()}
                                    </p>
                                    <p className="text-sm text-slate-600">
                                        <strong className="text-slate-900">Available Units:</strong>{" "}
                                        {kpi.total_units - kpi.occupied_units}
                                    </p>
                                    {occupancyPercent > 90 && (
                                        <p className="mt-4 p-3 bg-green-50 text-green-800 text-xs rounded border border-green-200 flex items-start">
                                            <CheckCircle2 className="w-4 h-4 mr-2 shrink-0" />
                                            Excellent occupancy performance
                                        </p>
                                    )}
                                    {occupancyPercent < 70 && (
                                        <p className="mt-4 p-3 bg-yellow-50 text-yellow-800 text-xs rounded border border-yellow-200 flex items-start">
                                            <AlertTriangle className="w-4 h-4 mr-2 shrink-0" />
                                            Below target occupancy - consider promotions
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default KPIDashboard;
