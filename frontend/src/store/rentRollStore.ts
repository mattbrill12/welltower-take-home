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

interface RentRollStore {
  records: RentRollRecord[];
  isLoading: boolean;
  error: string | null;
  fetchRentRollData: () => Promise<void>;
}

export const useRentRollStore = create<RentRollStore>((set) => ({
  records: [],
  isLoading: false,
  error: null,
  fetchRentRollData: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('http://localhost:4444/api/rent-roll');
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      const data: RentRollRecord[] = await response.json();
      set({ records: data, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch data';
      set({ error: errorMessage, isLoading: false });
    }
  },
}));
