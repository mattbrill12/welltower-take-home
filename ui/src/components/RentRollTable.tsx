import React, { useState } from "react";
import {
    ChevronUp,
    ChevronDown
} from "lucide-react";
import { RentRollSnapshot } from "../types";

interface RentRollTableProps {
    data: RentRollSnapshot[];
}

type SortKey = keyof RentRollSnapshot;
type SortDirection = "asc" | "desc";

interface SortConfig {
    key: SortKey;
    direction: SortDirection;
}

const RentRollTable: React.FC<RentRollTableProps> = ({ data }) => {
    const [sortConfig, setSortConfig] = useState<SortConfig>({
        key: "unit_number",
        direction: "asc",
    });

    const handleSort = (key: SortKey) => {
        let direction: SortDirection = "asc";
        if (sortConfig.key === key && sortConfig.direction === "asc") {
            direction = "desc";
        }
        setSortConfig({ key, direction });
    };

    const sortedData = [...data].sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === bValue) return 0;
        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        if (sortConfig.direction === "asc") {
            return aValue > bValue ? 1 : -1;
        } else {
            return aValue < bValue ? 1 : -1;
        }
    });

    const occupiedCount = data.filter((unit) => unit.resident_id).length;
    const totalUnits = data.length;
    const totalRent = data
        .filter((unit) => unit.resident_id)
        .reduce((sum, unit) => sum + (unit.monthly_rent || 0), 0);

    return (
        <div>
            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                        Total Units
                    </div>
                    <div className="text-3xl font-bold text-slate-900 mt-2">
                        {totalUnits}
                    </div>
                    <div className="text-xs text-slate-500 mt-2">in property</div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                        Occupied Units
                    </div>
                    <div className="text-3xl font-bold text-green-600 mt-2">
                        {occupiedCount}
                    </div>
                    <div className="text-xs text-slate-500 mt-2">
                        {totalUnits > 0
                            ? ((occupiedCount / totalUnits) * 100).toFixed(1)
                            : 0}
                        % occupancy
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                        Vacant Units
                    </div>
                    <div className="text-3xl font-bold text-red-600 mt-2">
                        {totalUnits - occupiedCount}
                    </div>
                    <div className="text-xs text-slate-500 mt-2">available</div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                        In-Place Monthly Rent
                    </div>
                    <div className="text-3xl font-bold text-blue-600 mt-2">
                        ${totalRent.toLocaleString()}
                    </div>
                    <div className="text-xs text-slate-500 mt-2">
                        {occupiedCount > 0
                            ? `$${Math.round(totalRent / occupiedCount).toLocaleString()} avg`
                            : "no occupied units"}
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>

                                <th
                                    onClick={() => handleSort("unit_number")}
                                    className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors group"
                                >
                                    <div className="flex items-center">
                                        Unit Number
                                        {sortConfig.key === "unit_number" && (
                                            sortConfig.direction === "asc" ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                                        )}
                                    </div>
                                </th>
                                <th
                                    onClick={() => handleSort("resident_name")}
                                    className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors group"
                                >
                                    <div className="flex items-center">
                                        Resident Name
                                        {sortConfig.key === "resident_name" && (
                                            sortConfig.direction === "asc" ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                                        )}
                                    </div>
                                </th>
                                <th
                                    onClick={() => handleSort("monthly_rent")}
                                    className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors group"
                                >
                                    <div className="flex items-center">
                                        Monthly Rent
                                        {sortConfig.key === "monthly_rent" && (
                                            sortConfig.direction === "asc" ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                                        )}
                                    </div>
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedData.map((unit, index) => {
                                return (
                                    <tr
                                        key={`${unit.unit_number}-${index}`}
                                        className="border-b border-slate-200 hover:bg-slate-50 transition-colors"
                                    >

                                        <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                                            {unit.unit_number}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {unit.resident_name || "—"}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            ${unit.monthly_rent?.toLocaleString() || "0"}
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            {unit.resident_id ? (
                                                <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                                                    Occupied
                                                </span>
                                            ) : (
                                                <span className="inline-block px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">
                                                    Vacant
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default RentRollTable;
