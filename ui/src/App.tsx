import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import useRentRollStore from "./store/rentRollStore";
import RentRollTable from "./components/RentRollTable";
import KPISummary from "./components/KPISummary";
import KPITrends from "./components/KPITrends";
import PropertyPerformanceTable from "./components/PropertyPerformanceTable";
import { calculateKPIs, calculateDailyTrends, inferMovements } from "./utils/kpiUtils";

import ActionModals from "./components/ActionModals";
import Sidebar from "./components/Sidebar";
import {
    AlertTriangle,
    CheckCircle2,
    Plus,
    Minus,
    DollarSign,
    ArrowRightLeft,
} from "lucide-react";

// --- Sub-Components (Views) ---

function DashboardView() {
    const {
        rentRollSnapshots,
        startDate,
        endDate,
        loading,
        setStartDate,
        setEndDate,
        properties,
    } = useRentRollStore();

    const [dashboardProperty, setDashboardProperty] = useState<number | null>(null);

    const kpiData = useMemo(() =>
        calculateKPIs(rentRollSnapshots, { propertyId: dashboardProperty, startDate, endDate }),
        [rentRollSnapshots, dashboardProperty, startDate, endDate]
    );

    const dailyTrends = useMemo(() =>
        calculateDailyTrends(rentRollSnapshots, { propertyId: dashboardProperty, startDate, endDate }),
        [rentRollSnapshots, dashboardProperty, startDate, endDate]
    );

    const movementsData = useMemo(() =>
        inferMovements(rentRollSnapshots, { propertyId: dashboardProperty, startDate, endDate }),
        [rentRollSnapshots, dashboardProperty, startDate, endDate]
    );

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Performance Overview</h2>
                    <p className="text-slate-500">High-level metrics across your portfolio.</p>
                </div>
                {/* KPI Date Range */}
            </div>

            {/* Filters Container */}
            <div className="flex flex-col sm:flex-row gap-4">
                {/* Property Filter for Dashboard */}
                <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm self-start">
                    <div className="flex items-center px-3 border-r border-slate-100">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-2">Property</span>
                    </div>
                    <select
                        value={dashboardProperty || ""}
                        onChange={(e) => setDashboardProperty(e.target.value ? parseInt(e.target.value) : null)}
                        className="px-3 py-1.5 text-sm text-slate-700 focus:outline-none bg-transparent"
                    >
                        <option value="">All Properties</option>
                        {properties.map((prop) => (
                            <option key={prop.property_id} value={prop.property_id}>
                                {prop.property_name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Date Filter */}
                <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm self-start">
                    <div className="flex items-center px-3 border-r border-slate-100">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-2">Period</span>
                    </div>
                    <input
                        type="date"
                        value={startDate || ""}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="px-3 py-1.5 text-sm text-slate-700 focus:outline-none bg-transparent"
                    />
                    <span className="flex items-center text-slate-400 px-1">→</span>
                    <input
                        type="date"
                        value={endDate || ""}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="px-3 py-1.5 text-sm text-slate-700 focus:outline-none bg-transparent"
                    />
                </div>
            </div>

            {loading && !kpiData ? (
                <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl shadow-sm border border-slate-100">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
                    <p className="text-slate-500 font-medium">Loading metrics...</p>
                </div>
            ) : (
                <div className="space-y-8">
                    <KPISummary kpiData={kpiData} movementsData={movementsData} />

                    <KPITrends dailyTrends={dailyTrends} kpiData={kpiData} loading={loading} />

                    <PropertyPerformanceTable data={kpiData} />
                </div>
            )}
        </div>
    );
}

function RentRollView() {
    const {
        rentRollSnapshots,
        properties,
        dates,
        selectedDate,
        selectedProperty,
        loading,
        setSelectedDate,
        setSelectedProperty,
        openModal
    } = useRentRollStore();
    console.log({ rentRollSnapshots, properties });

    // Auto-select first property if none selected when viewing Rent Roll
    useEffect(() => {
        if (!loading && properties.length > 0 && selectedProperty === null) {
            setSelectedProperty(properties[0].property_id);
        }
    }, [loading, properties, selectedProperty, setSelectedProperty]);

    const filteredSnapshots = useMemo(() => {
        let data = rentRollSnapshots;
        if (selectedDate) data = data.filter(s => s.date === selectedDate);
        if (selectedProperty) data = data.filter(s => s.property_id === selectedProperty);
        return data;
    }, [rentRollSnapshots, selectedDate, selectedProperty]);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Rent Roll</h2>
                    <p className="text-slate-500">Manage units, residents, and lease details.</p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => openModal("addUnit")}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-all font-medium text-sm flex items-center"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Unit
                    </button>
                    <button
                        onClick={() => openModal("moveIn")}
                        className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg shadow-sm transition-all font-medium text-sm flex items-center"
                    >
                        <Plus className="w-4 h-4 mr-2 text-blue-600" />
                        Move In
                    </button>
                    <button
                        onClick={() => openModal("moveOut")}
                        className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg shadow-sm transition-all font-medium text-sm flex items-center"
                    >
                        <Minus className="w-4 h-4 mr-2 text-red-500" />
                        Move Out
                    </button>
                    <button
                        onClick={() => openModal("transfer")}
                        className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg shadow-sm transition-all font-medium text-sm flex items-center"
                    >
                        <ArrowRightLeft className="w-4 h-4 mr-2 text-slate-400" />
                        Transfer
                    </button>
                    <button
                        onClick={() => openModal("rentIncrease")}
                        className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg shadow-sm transition-all font-medium text-sm flex items-center"
                    >
                        <DollarSign className="w-4 h-4 mr-2 text-green-600" />
                        Adjust Rent
                    </button>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col md:flex-row gap-4 items-center">
                <div className="flex-1 w-full md:w-auto">
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5 ml-1">
                        Select Property
                    </label>
                    <select
                        value={selectedProperty || ""}
                        onChange={(e) => setSelectedProperty(parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
                    >
                        {properties.map((prop) => (
                            <option key={prop.property_id} value={prop.property_id}>
                                {prop.property_name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="w-px h-10 bg-slate-100 hidden md:block"></div>

                <div className="flex-1 w-full md:w-auto">
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5 ml-1">
                        Snapshot Date
                    </label>
                    <input
                        type="date"
                        value={selectedDate || ""}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
                        min={dates[0]}
                        max={dates[dates.length - 1]}
                    />
                </div>
            </div>

            {/* Table */}
            {loading && !filteredSnapshots ? (
                <div className="flex flex-col items-center justify-center py-24">
                    <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-slate-500 font-medium">Fetching rent roll snapshot...</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <RentRollTable data={filteredSnapshots} />
                </div>
            )}
        </div>
    );
}

// --- Main Layout ---

function Layout() {
    const {
        loading,
        error,
        success,
        clearMessages,
        loadData,
        dates
    } = useRentRollStore();

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        if (error || success) {
            const timer = setTimeout(() => clearMessages(), 4000);
            return () => clearTimeout(timer);
        }
    }, [error, success, clearMessages]);

    // Initial Loading State (Full Screen)
    if (loading && !dates.length) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <p className="mt-4 text-slate-600 font-medium">Initializing Workspace...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
            {/* Sidebar Navigation */}
            <Sidebar className="hidden md:flex shrink-0 fixed inset-y-0 z-20" />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col md:pl-64 min-w-0 transition-all duration-300">

                {/* Global Alerts Area (Floating) */}
                <div className="fixed top-6 right-6 z-50 flex flex-col gap-2 max-w-md w-full pointer-events-none">
                    {error && (
                        <div className="pointer-events-auto p-4 bg-white border-l-4 border-red-500 rounded-r shadow-lg flex items-start gap-3 animate-in slide-in-from-right duration-300">
                            <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
                            <div className="text-sm text-slate-700">{error}</div>
                        </div>
                    )}
                    {success && (
                        <div className="pointer-events-auto p-4 bg-white border-l-4 border-green-500 rounded-r shadow-lg flex items-start gap-3 animate-in slide-in-from-right duration-300">
                            <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                            <div className="text-sm text-slate-700">{success}</div>
                        </div>
                    )}
                </div>

                {/* Page Content */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
                    <Routes>
                        <Route path="/" element={<DashboardView />} />
                        <Route path="/rent-roll" element={<RentRollView />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </main>
            </div>

            {/* Modals */}
            <ActionModals />
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Layout />
        </BrowserRouter>
    );
}

export default App;
