import React from "react";
import {
    DollarSign,
    Percent,
    Building,
    UserCheck,
    UserPlus,
    UserMinus,
} from "lucide-react";
import { KPI, MovementData } from "../types";

interface KPISummaryProps {
    kpiData: KPI[] | null;
    movementsData: MovementData[] | null;
}

const KPISummary: React.FC<KPISummaryProps> = ({ kpiData, movementsData }) => {
    if (!kpiData || kpiData.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-8 text-center text-slate-500 mb-8">
                No KPI data available for this range.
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
                            across selections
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
                        <div className="text-xs text-slate-500 mt-2">across selections</div>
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
                        <div className="text-xs text-slate-500 mt-2">across selections</div>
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
                            % of selection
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
                        <div className="text-xs text-slate-500 mt-2">this period</div>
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
                        <div className="text-xs text-slate-500 mt-2">this period</div>
                    </div>
                    <div className="p-2 bg-red-50 rounded-lg">
                        <UserMinus className="w-6 h-6 text-red-600" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default KPISummary;
