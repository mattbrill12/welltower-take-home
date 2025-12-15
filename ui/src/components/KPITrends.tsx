import React from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Legend
} from 'recharts';
import { KPI } from '../types';

interface KPITrendsProps {
    dailyTrends: any[] | null;
    kpiData: KPI[] | null;
    loading: boolean;
}

const KPITrends: React.FC<KPITrendsProps> = ({ dailyTrends, kpiData, loading }) => {

    if (loading && !dailyTrends) {
        return (
            <div className="flex items-center justify-center h-64 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-500">Loading charts...</p>
            </div>
        );
    }

    if (!dailyTrends || dailyTrends.length === 0) {
        return null; // Or empty state
    }

    // Format Property Data for Bar Chart
    const propertyComparisonData = kpiData?.map((k: any) => ({
        name: k.property_name,
        Rent: k.average_rent,
        Occupancy: parseFloat(k.occupancy_rate)
    })) || [];

    // Process dailyTrends to flatten breakdown for Recharts
    const chartData = dailyTrends?.map((day: any) => {
        const flatDay: any = { ...day };
        if (day.breakdown) {
            day.breakdown.forEach((b: any) => {
                flatDay[b.name] = b.occupancy;
            });
        }
        return flatDay;
    }) || [];

    // Get unique property names for lines
    const propertyNames = Array.from(new Set(
        dailyTrends?.flatMap((d: any) => d.breakdown ? d.breakdown.map((b: any) => b.name) : []) || []
    )).sort();

    const colors = ["#2563eb", "#ea580c", "#16a34a", "#9333ea", "#db2777"];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in duration-700 delay-100 mb-8">
            {/* Occupancy Trend Line Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-6">Occupancy Trend by Property</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis
                                dataKey="date"
                                tickFormatter={(str) => new Date(str).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                stroke="#94a3b8"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                dy={10}
                            />
                            <YAxis
                                stroke="#94a3b8"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `${value}%`}
                                domain={[0, 100]}
                            />
                            <Tooltip
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                labelFormatter={(label) => new Date(label).toLocaleDateString()}
                            />
                            <Legend />
                            <Line
                                type="monotone"
                                dataKey="occupancyRate"
                                stroke="#64748b"
                                strokeWidth={2}
                                strokeDasharray="5 5"
                                dot={false}
                                name="Portfolio Avg"
                            />
                            {propertyNames.map((name, index) => (
                                <Line
                                    key={name as string}
                                    type="monotone"
                                    dataKey={name as string}
                                    stroke={colors[index % colors.length]}
                                    strokeWidth={3}
                                    dot={false}
                                    name={name as string}
                                    connectNulls
                                />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Property Comparison Bar Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-6">Property Revenue Comparison</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={propertyComparisonData} barSize={40}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis
                                dataKey="name"
                                stroke="#94a3b8"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                dy={10}
                            />
                            <YAxis
                                stroke="#94a3b8"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `$${value}`}
                            />
                            <Tooltip
                                cursor={{ fill: '#f1f5f9' }}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Bar
                                dataKey="Rent"
                                fill="#0ea5e9"
                                radius={[4, 4, 0, 0]}
                                name="Avg Rent"
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default KPITrends;
