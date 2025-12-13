import { useEffect, useState } from 'react';
import { useRentRollStore } from './store/rentRollStore';
import { Button } from './components/ui/button';
import KPIDashboard from './components/KPIDashboard';
import OccupancyChart from './components/OccupancyChart';
import RentRollTable from './components/RentRollTable';
import ActionModals from './components/ActionModals';

export default function App() {
  const {
    rentRollData,
    properties,
    dates,
    selectedDate,
    selectedPropertyId,
    loading,
    error,
    fetchRentRollData,
    fetchProperties,
    fetchDates,
    setSelectedDate,
    setSelectedPropertyId,
  } = useRentRollStore();

  const [showMoveIn, setShowMoveIn] = useState(false);
  const [showMoveOut, setShowMoveOut] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [showUpdateRent, setShowUpdateRent] = useState(false);

  useEffect(() => {
    fetchRentRollData();
    fetchProperties();
    fetchDates();
  }, []);

  const filteredData = rentRollData.filter(record => {
    if (selectedDate && record.date !== selectedDate) return false;
    if (selectedPropertyId && record.property_id !== selectedPropertyId) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center gap-3">
            <div className="text-4xl">🏢</div>
            <div>
              <h1 className="text-4xl font-bold text-white">Rent Roll Management</h1>
              <p className="text-blue-100 mt-2">Real-time property occupancy & revenue tracking</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Filters & Actions</h2>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">📅 Date</label>
              <select
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {dates.map(date => (
                  <option key={date} value={date}>{date}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">🏠 Property</label>
              <select
                value={selectedPropertyId || ''}
                onChange={(e) => setSelectedPropertyId(e.target.value ? parseInt(e.target.value) : null)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Properties</option>
                {properties.map(prop => (
                  <option key={prop.property_id} value={prop.property_id}>
                    {prop.property_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <Button variant="default" onClick={() => setShowMoveIn(true)} className="w-full">
                ➕ Move In
              </Button>
            </div>

            <div className="flex items-end">
              <Button variant="secondary" onClick={() => setShowMoveOut(true)} className="w-full">
                ➖ Move Out
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Button variant="outline" onClick={() => setShowTransfer(true)} className="w-full">
              🔄 Transfer Resident
            </Button>
            <Button variant="outline" onClick={() => setShowUpdateRent(true)} className="w-full">
              💰 Update Rent
            </Button>
          </div>
        </div>

        <KPIDashboard data={filteredData} properties={properties} selectedDate={selectedDate} />

        <div className="mt-8">
          <OccupancyChart
            rentRollData={rentRollData}
            properties={properties}
            selectedPropertyId={selectedPropertyId}
          />
        </div>

        <div className="mt-8">
          <RentRollTable data={filteredData} loading={loading} />
        </div>
      </main>

      <ActionModals
        showMoveIn={showMoveIn}
        showMoveOut={showMoveOut}
        showTransfer={showTransfer}
        showUpdateRent={showUpdateRent}
        onCloseMoveIn={() => setShowMoveIn(false)}
        onCloseMoveOut={() => setShowMoveOut(false)}
        onCloseTransfer={() => setShowTransfer(false)}
        onCloseUpdateRent={() => setShowUpdateRent(false)}
        properties={properties}
        rentRollData={filteredData}
      />
    </div>
  );
}
