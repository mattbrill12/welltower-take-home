import React, { useState } from 'react';
import { useRentRollStore, Property, RentRollRecord } from '../store/rentRollStore';
import { Button } from './ui/button';

interface ActionModalsProps {
  showMoveIn: boolean;
  showMoveOut: boolean;
  showTransfer: boolean;
  showUpdateRent: boolean;
  onCloseMoveIn: () => void;
  onCloseMoveOut: () => void;
  onCloseTransfer: () => void;
  onCloseUpdateRent: () => void;
  properties: Property[];
  rentRollData: RentRollRecord[];
}

export default function ActionModals({
  showMoveIn,
  showMoveOut,
  showTransfer,
  showUpdateRent,
  onCloseMoveIn,
  onCloseMoveOut,
  onCloseTransfer,
  onCloseUpdateRent,
  properties,
  rentRollData,
}: ActionModalsProps) {
  const { moveInResident, moveOutResident, transferResident, updateRent } = useRentRollStore();

  // Move In Form State
  const [moveInForm, setMoveInForm] = useState({
    propertyId: '',
    unitNumber: '',
    residentName: '',
    moveInDate: '',
    monthlyRent: '',
  });

  // Move Out Form State
  const [moveOutForm, setMoveOutForm] = useState({
    propertyId: '',
    unitNumber: '',
    moveOutDate: '',
  });

  // Transfer Form State
  const [transferForm, setTransferForm] = useState({
    propertyId: '',
    fromUnit: '',
    toUnit: '',
    transferDate: '',
  });

  // Update Rent Form State
  const [updateRentForm, setUpdateRentForm] = useState({
    propertyId: '',
    unitNumber: '',
    newRent: '',
    effectiveDate: '',
  });

  // Get units for a property
  const getUnitsForProperty = (propId: string) => {
    if (!propId) return [];
    const units = [...new Set(rentRollData
      .filter(r => r.property_id === parseInt(propId))
      .map(r => r.unit_number))];
    return units.sort();
  };

  // Get occupied units
  const getOccupiedUnits = (propId: string) => {
    if (!propId) return [];
    return [...new Set(rentRollData
      .filter(r => r.property_id === parseInt(propId) && r.resident_id)
      .map(r => r.unit_number))];
  };

  // Get vacant units
  const getVacantUnits = (propId: string) => {
    if (!propId) return [];
    return [...new Set(rentRollData
      .filter(r => r.property_id === parseInt(propId) && !r.resident_id)
      .map(r => r.unit_number))];
  };

  const handleMoveIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moveInForm.propertyId || !moveInForm.unitNumber || !moveInForm.residentName || !moveInForm.moveInDate || !moveInForm.monthlyRent) {
      alert('Please fill in all fields');
      return;
    }
    await moveInResident(
      parseInt(moveInForm.propertyId),
      moveInForm.unitNumber,
      moveInForm.residentName,
      moveInForm.moveInDate,
      parseFloat(moveInForm.monthlyRent)
    );
    setMoveInForm({ propertyId: '', unitNumber: '', residentName: '', moveInDate: '', monthlyRent: '' });
    onCloseMoveIn();
  };

  const handleMoveOut = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moveOutForm.propertyId || !moveOutForm.unitNumber || !moveOutForm.moveOutDate) {
      alert('Please fill in all fields');
      return;
    }
    await moveOutResident(
      parseInt(moveOutForm.propertyId),
      moveOutForm.unitNumber,
      moveOutForm.moveOutDate
    );
    setMoveOutForm({ propertyId: '', unitNumber: '', moveOutDate: '' });
    onCloseMoveOut();
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferForm.propertyId || !transferForm.fromUnit || !transferForm.toUnit || !transferForm.transferDate) {
      alert('Please fill in all fields');
      return;
    }
    await transferResident(
      parseInt(transferForm.propertyId),
      transferForm.fromUnit,
      transferForm.toUnit,
      transferForm.transferDate
    );
    setTransferForm({ propertyId: '', fromUnit: '', toUnit: '', transferDate: '' });
    onCloseTransfer();
  };

  const handleUpdateRent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateRentForm.propertyId || !updateRentForm.unitNumber || !updateRentForm.newRent || !updateRentForm.effectiveDate) {
      alert('Please fill in all fields');
      return;
    }
    await updateRent(
      parseInt(updateRentForm.propertyId),
      updateRentForm.unitNumber,
      parseFloat(updateRentForm.newRent),
      updateRentForm.effectiveDate
    );
    setUpdateRentForm({ propertyId: '', unitNumber: '', newRent: '', effectiveDate: '' });
    onCloseUpdateRent();
  };

  // Modal Component
  const Modal = ({ isOpen, onClose, title, children }: any) => {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-lg max-w-md w-full mx-4 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">{title}</h2>
          {children}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Move In Modal */}
      <Modal isOpen={showMoveIn} onClose={onCloseMoveIn} title="Move In Resident">
        <form onSubmit={handleMoveIn} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Property</label>
            <select
              value={moveInForm.propertyId}
              onChange={(e) => setMoveInForm({ ...moveInForm, propertyId: e.target.value, unitNumber: '' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Property</option>
              {properties.map(prop => (
                <option key={prop.property_id} value={prop.property_id}>{prop.property_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Unit</label>
            <select
              value={moveInForm.unitNumber}
              onChange={(e) => setMoveInForm({ ...moveInForm, unitNumber: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Unit</option>
              {getVacantUnits(moveInForm.propertyId).map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Resident Name</label>
            <input
              type="text"
              value={moveInForm.residentName}
              onChange={(e) => setMoveInForm({ ...moveInForm, residentName: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Move-In Date</label>
            <input
              type="date"
              value={moveInForm.moveInDate}
              onChange={(e) => setMoveInForm({ ...moveInForm, moveInDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Rent</label>
            <input
              type="number"
              value={moveInForm.monthlyRent}
              onChange={(e) => setMoveInForm({ ...moveInForm, monthlyRent: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="0.00"
              step="0.01"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" variant="default" className="flex-1">Move In</Button>
            <Button type="button" variant="outline" onClick={onCloseMoveIn} className="flex-1">Cancel</Button>
          </div>
        </form>
      </Modal>

      {/* Move Out Modal */}
      <Modal isOpen={showMoveOut} onClose={onCloseMoveOut} title="Move Out Resident">
        <form onSubmit={handleMoveOut} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Property</label>
            <select
              value={moveOutForm.propertyId}
              onChange={(e) => setMoveOutForm({ ...moveOutForm, propertyId: e.target.value, unitNumber: '' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Property</option>
              {properties.map(prop => (
                <option key={prop.property_id} value={prop.property_id}>{prop.property_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Unit</label>
            <select
              value={moveOutForm.unitNumber}
              onChange={(e) => setMoveOutForm({ ...moveOutForm, unitNumber: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Unit</option>
              {getOccupiedUnits(moveOutForm.propertyId).map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Move-Out Date</label>
            <input
              type="date"
              value={moveOutForm.moveOutDate}
              onChange={(e) => setMoveOutForm({ ...moveOutForm, moveOutDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" variant="destructive" className="flex-1">Move Out</Button>
            <Button type="button" variant="outline" onClick={onCloseMoveOut} className="flex-1">Cancel</Button>
          </div>
        </form>
      </Modal>

      {/* Transfer Modal */}
      <Modal isOpen={showTransfer} onClose={onCloseTransfer} title="Transfer Resident">
        <form onSubmit={handleTransfer} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Property</label>
            <select
              value={transferForm.propertyId}
              onChange={(e) => setTransferForm({ ...transferForm, propertyId: e.target.value, fromUnit: '', toUnit: '' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Property</option>
              {properties.map(prop => (
                <option key={prop.property_id} value={prop.property_id}>{prop.property_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">From Unit</label>
            <select
              value={transferForm.fromUnit}
              onChange={(e) => setTransferForm({ ...transferForm, fromUnit: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Unit</option>
              {getOccupiedUnits(transferForm.propertyId).map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">To Unit</label>
            <select
              value={transferForm.toUnit}
              onChange={(e) => setTransferForm({ ...transferForm, toUnit: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Unit</option>
              {getVacantUnits(transferForm.propertyId).map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Transfer Date</label>
            <input
              type="date"
              value={transferForm.transferDate}
              onChange={(e) => setTransferForm({ ...transferForm, transferDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" variant="default" className="flex-1">Transfer</Button>
            <Button type="button" variant="outline" onClick={onCloseTransfer} className="flex-1">Cancel</Button>
          </div>
        </form>
      </Modal>

      {/* Update Rent Modal */}
      <Modal isOpen={showUpdateRent} onClose={onCloseUpdateRent} title="Update Rent">
        <form onSubmit={handleUpdateRent} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Property</label>
            <select
              value={updateRentForm.propertyId}
              onChange={(e) => setUpdateRentForm({ ...updateRentForm, propertyId: e.target.value, unitNumber: '' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Property</option>
              {properties.map(prop => (
                <option key={prop.property_id} value={prop.property_id}>{prop.property_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Unit</label>
            <select
              value={updateRentForm.unitNumber}
              onChange={(e) => setUpdateRentForm({ ...updateRentForm, unitNumber: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Unit</option>
              {getOccupiedUnits(updateRentForm.propertyId).map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">New Monthly Rent</label>
            <input
              type="number"
              value={updateRentForm.newRent}
              onChange={(e) => setUpdateRentForm({ ...updateRentForm, newRent: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="0.00"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Effective Date</label>
            <input
              type="date"
              value={updateRentForm.effectiveDate}
              onChange={(e) => setUpdateRentForm({ ...updateRentForm, effectiveDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" variant="default" className="flex-1">Update Rent</Button>
            <Button type="button" variant="outline" onClick={onCloseUpdateRent} className="flex-1">Cancel</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
