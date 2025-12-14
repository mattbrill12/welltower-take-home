import { create } from 'zustand';

export interface RentRollRecord {
    date: Date;
    property_id: number;
    property_name: string;
    unit_number: string;
    resident_id: string | null;
    resident_name: string | null;
    monthly_rent: number;
}


interface RentRollStore {
    records: RentRollRecord[];
    startDate: Date;
    endDate: Date;
    isLoading: boolean;
    error: string | null;
    fetchRentRollData: () => Promise<void>;
    addUnit: (propertyId: number, property_name: string, unit_number: string, startDate: Date) => void;
    moveIn: (propertyId: number, property_name: string, unit_number: string, moveInDate: Date, residentId: string, residentName: string, monthlyRent: number) => void;
}

export const useRentRollStore = create<RentRollStore>((set) => ({
    records: [],
    isLoading: false,
    error: null,
    startDate: new Date(),
    endDate: new Date(),
    fetchRentRollData: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await fetch('http://localhost:4444/api/rent-roll');
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            const data: RentRollRecord[] = await response.json();
            set({ records: data, isLoading: false, startDate: data[0].date, endDate: new Date(data[data.length - 1].date) });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to fetch data';
            set({ error: errorMessage, isLoading: false, startDate: new Date(), endDate: new Date() });
        }
    },
    addUnit: (propertyId: number, property_name: string, unit_number: string, startDate: Date) => {
        set((state) => {
            const newRecords: RentRollRecord[] = [];
            let currentDate = new Date(startDate);
            while (currentDate <= state.endDate) {
                newRecords.push({
                    date: new Date(currentDate),
                    property_id: propertyId,
                    property_name: property_name,
                    unit_number: unit_number,
                    resident_id: null,
                    resident_name: null,
                    monthly_rent: 0,
                });
                currentDate.setDate(currentDate.getDate() + 1);
            }

            return {
                ...state,
                records: [...state.records, ...newRecords],
            };
        });
    },
    moveIn: (propertyId: number, property_name: string, unit_number: string, moveInDate: Date, residentId: string, residentName: string, monthlyRent: number) => {
        set((state) => {
           

            // Update all records from moveInDate onwards for this unit
            const updatedRecords = state.records.map(record => {
                if (
                    record.property_id === propertyId &&
                    record.property_name === property_name &&   
                    record.unit_number === unit_number &&
                    new Date(record.date) >= moveInDate
                ) {
                    return {
                        ...record,
                        resident_id: residentId,
                        resident_name: residentName,
                        monthly_rent: monthlyRent,
                    };
                }
                return record;
            });

            return {
                ...state,
                records: updatedRecords,
            };
        });
    },
}));
