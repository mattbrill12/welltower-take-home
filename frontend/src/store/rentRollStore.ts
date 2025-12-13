import { create } from 'zustand';

export interface RentRollRecord {
  date: string;
  property_id: number;
  property_name: string;
  unit_number: string;
  resident_id: string | null;
  resident_name: string | null;
  monthly_rent: number;
}

export interface Property {
  property_id: number;
  property_name: string;
}

interface RentRollStore {
  rentRollData: RentRollRecord[];
  properties: Property[];
  dates: string[];
  selectedDate: string;
  selectedPropertyId: number | null;
  loading: boolean;
  error: string | null;

  // Actions
  fetchRentRollData: () => Promise<void>;
  fetchProperties: () => Promise<void>;
  fetchDates: () => Promise<void>;
  setSelectedDate: (date: string) => void;
  setSelectedPropertyId: (propertyId: number | null) => void;
  moveInResident: (propertyId: number, unitNumber: string, residentName: string, moveInDate: string, monthlyRent: number) => Promise<void>;
  moveOutResident: (propertyId: number, unitNumber: string, moveOutDate: string) => Promise<void>;
  transferResident: (propertyId: number, fromUnit: string, toUnit: string, transferDate: string) => Promise<void>;
  updateRent: (propertyId: number, unitNumber: string, newRent: number, effectiveDate: string) => Promise<void>;
}

const API_URL = 'http://localhost:5001/api';

export const useRentRollStore = create<RentRollStore>((set, get) => ({
  rentRollData: [],
  properties: [],
  dates: [],
  selectedDate: '',
  selectedPropertyId: null,
  loading: false,
  error: null,

  fetchRentRollData: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`${API_URL}/rent-roll`);
      const data = await response.json();
      set({ rentRollData: data, loading: false });
    } catch (error) {
      set({ error: 'Failed to fetch rent roll data', loading: false });
    }
  },

  fetchProperties: async () => {
    try {
      const response = await fetch(`${API_URL}/properties`);
      const data = await response.json();
      set({ properties: data });
    } catch (error) {
      set({ error: 'Failed to fetch properties' });
    }
  },

  fetchDates: async () => {
    try {
      const response = await fetch(`${API_URL}/dates`);
      const data = await response.json();
      set({ dates: data, selectedDate: data[data.length - 1] || '' });
    } catch (error) {
      set({ error: 'Failed to fetch dates' });
    }
  },

  setSelectedDate: (date: string) => {
    set({ selectedDate: date });
  },

  setSelectedPropertyId: (propertyId: number | null) => {
    set({ selectedPropertyId: propertyId });
  },

  moveInResident: async (propertyId: number, unitNumber: string, residentName: string, moveInDate: string, monthlyRent: number) => {
    set({ loading: true, error: null });
    try {
      await fetch(`${API_URL}/actions/move-in`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ property_id: propertyId, unit_number: unitNumber, resident_name: residentName, move_in_date: moveInDate, monthly_rent: monthlyRent }),
      });
      await get().fetchRentRollData();
      set({ loading: false });
    } catch (error) {
      set({ error: 'Failed to move in resident', loading: false });
    }
  },

  moveOutResident: async (propertyId: number, unitNumber: string, moveOutDate: string) => {
    set({ loading: true, error: null });
    try {
      await fetch(`${API_URL}/actions/move-out`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ property_id: propertyId, unit_number: unitNumber, move_out_date: moveOutDate }),
      });
      await get().fetchRentRollData();
      set({ loading: false });
    } catch (error) {
      set({ error: 'Failed to move out resident', loading: false });
    }
  },

  transferResident: async (propertyId: number, fromUnit: string, toUnit: string, transferDate: string) => {
    set({ loading: true, error: null });
    try {
      await fetch(`${API_URL}/actions/transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ property_id: propertyId, from_unit: fromUnit, to_unit: toUnit, transfer_date: transferDate }),
      });
      await get().fetchRentRollData();
      set({ loading: false });
    } catch (error) {
      set({ error: 'Failed to transfer resident', loading: false });
    }
  },

  updateRent: async (propertyId: number, unitNumber: string, newRent: number, effectiveDate: string) => {
    set({ loading: true, error: null });
    try {
      await fetch(`${API_URL}/actions/update-rent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ property_id: propertyId, unit_number: unitNumber, new_rent: newRent, effective_date: effectiveDate }),
      });
      await get().fetchRentRollData();
      set({ loading: false });
    } catch (error) {
      set({ error: 'Failed to update rent', loading: false });
    }
  },
}));
