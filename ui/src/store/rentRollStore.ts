import { create } from "zustand";
import { RentRollSnapshot, Property } from "../types";
import { api } from "../api/api";

// Action Payloads
interface ActionPayload {
    propertyId: number;
    date: string;
    unitNumber: string;
}

interface MoveInPayload extends ActionPayload {
    residentId: number;
    residentName: string;
    monthlyRent: number;
}

interface MoveOutPayload extends ActionPayload { }

interface RentIncreasePayload extends ActionPayload {
    monthlyRent?: number;
    percentageAdjustment?: number;
    applyToAll?: boolean; // New field for bulk update
}

interface TransferPayload extends ActionPayload {
    newUnitNumber: string;
    // residentId, residentName, monthlyRent removed as they will be derived from store state
}

interface AddUnitPayload extends ActionPayload {
    // monthlyRent removed, defaults to 0
}

interface RentRollStore {
    // Data
    rentRollSnapshots: RentRollSnapshot[];
    properties: Property[];
    dates: string[];

    // UI State
    selectedProperty: number | null;
    selectedDate: string | null;
    loading: boolean;
    error: string | null;
    success: string | null;
    activeTab: string;
    modals: {
        moveIn: boolean;
        moveOut: boolean;
        rentIncrease: boolean;
        transfer: boolean;
        addUnit: boolean;
    };
    startDate: string | null;
    endDate: string | null;
    selectedUnit: any | null;

    // Actions
    loadData: () => Promise<void>;
    setSelectedProperty: (id: number | null) => void;
    setSelectedDate: (date: string | null) => void;
    setStartDate: (date: string | null) => void;
    setEndDate: (date: string | null) => void;
    openModal: (name: string) => void;
    closeModal: (name: string) => void;
    clearMessages: () => void;
    setSelectedUnit: (unit: any) => void;

    // Targeted Actions
    moveIn: (payload: MoveInPayload) => Promise<void>;
    moveOut: (payload: MoveOutPayload) => Promise<void>;
    adjustRent: (payload: RentIncreasePayload) => Promise<void>;
    transfer: (payload: TransferPayload) => Promise<void>;
    addUnit: (payload: AddUnitPayload) => Promise<void>;
}

const useRentRollStore = create<RentRollStore>((set, get) => ({
    // Initial State
    rentRollSnapshots: [],
    properties: [],
    dates: [],
    selectedProperty: null,
    selectedDate: null,
    loading: false,
    error: null,
    success: null,
    activeTab: "rent-roll",
    modals: {
        moveIn: false,
        moveOut: false,
        rentIncrease: false,
        transfer: false,
        addUnit: false,
    },
    startDate: null,
    endDate: null,
    selectedUnit: null,

    // Actions
    loadData: async () => {
        set({ loading: true, error: null });
        try {
            const data = await api.fetchRentRoll();

            // 1. Derive Properties
            const uniqueProps = new Map<number, Property>();
            data.forEach((item: RentRollSnapshot) => {
                if (!uniqueProps.has(item.property_id)) {
                    uniqueProps.set(item.property_id, {
                        property_id: item.property_id,
                        property_name: item.property_name
                    });
                }
            });
            const properties = Array.from(uniqueProps.values());

            // 2. Derive Dates
            const dates = Array.from(new Set(data.map((item: RentRollSnapshot) => item.date))).sort();

            // 3. Defaults
            const initialDate = dates[dates.length - 1] || null;

            set({
                rentRollSnapshots: data,
                properties,
                dates,
                selectedDate: initialDate,
                selectedProperty: null, // Default to All Properties
                startDate: dates[0] || null,
                endDate: dates[dates.length - 1] || null
            });

        } catch (err: any) {
            set({ error: err.message || "Failed to load" });
        } finally {
            set({ loading: false });
        }
    },

    setSelectedProperty: (id) => {
        set({ selectedProperty: id });
    },

    setSelectedDate: (date) => {
        set({ selectedDate: date });
    },

    setStartDate: (date) => set({ startDate: date }),
    setEndDate: (date) => set({ endDate: date }),

    openModal: (name) => set(state => ({ modals: { ...state.modals, [name]: true } })),
    closeModal: (name) => set(state => ({ modals: { ...state.modals, [name]: false } })),
    clearMessages: () => set({ error: null, success: null }),

    setSelectedUnit: (unit) => set({ selectedUnit: unit }),

    // Targeted Actions
    moveIn: async (payload) => {
        set({ loading: true, error: null });
        try {
            await new Promise(resolve => setTimeout(resolve, 600));
            const currentRecords = get().rentRollSnapshots;
            const newRecords = currentRecords.map(record => {
                if (record.property_id === payload.propertyId && record.unit_number === payload.unitNumber && record.date >= payload.date) {
                    return {
                        ...record,
                        resident_id: payload.residentId,
                        resident_name: payload.residentName,
                        lease_start: payload.date,
                        monthly_rent: payload.monthlyRent,
                        lease_end: null
                    };
                }
                return record;
            });
            set({ rentRollSnapshots: newRecords, loading: false, success: "Move-in processed successfully", modals: { ...get().modals, moveIn: false } });
        } catch (err: any) {
            set({ loading: false, error: err.message });
        }
    },

    moveOut: async (payload) => {
        set({ loading: true, error: null });
        try {
            await new Promise(resolve => setTimeout(resolve, 600));
            const currentRecords = get().rentRollSnapshots;
            const newRecords = currentRecords.map(record => {
                if (record.property_id === payload.propertyId && record.unit_number === payload.unitNumber && record.date >= payload.date) {
                    return {
                        ...record,
                        resident_id: null,
                        resident_name: null,
                        lease_start: null,
                        lease_end: null
                    };
                }
                return record;
            });
            set({ rentRollSnapshots: newRecords, loading: false, success: "Move-out processed successfully", modals: { ...get().modals, moveOut: false } });
        } catch (err: any) {
            set({ loading: false, error: err.message });
        }
    },

    adjustRent: async (payload) => {
        set({ loading: true, error: null });
        try {
            await new Promise(resolve => setTimeout(resolve, 600));
            const currentRecords = get().rentRollSnapshots;
            const newRecords = currentRecords.map(record => {
                const isMatch = record.property_id === payload.propertyId && record.date >= payload.date;
                if (!isMatch) return record;

                let newRent = record.monthly_rent;

                // Determine target units
                const isTarget = payload.applyToAll
                    ? !!record.resident_id // All occupied
                    : record.unit_number === payload.unitNumber; // Single unit

                if (isTarget) {
                    if (payload.percentageAdjustment !== undefined) {
                        newRent = Math.round(record.monthly_rent * (1 + payload.percentageAdjustment / 100));
                    } else if (payload.monthlyRent !== undefined) {
                        newRent = payload.monthlyRent;
                    }
                    return { ...record, monthly_rent: newRent };
                }
                return record;
            });
            set({ rentRollSnapshots: newRecords, loading: false, success: "Rent adjustment processed successfully", modals: { ...get().modals, rentIncrease: false } });
        } catch (err: any) {
            set({ loading: false, error: err.message });
        }
    },

    transfer: async (payload) => {
        set({ loading: true, error: null });
        try {
            await new Promise(resolve => setTimeout(resolve, 600));
            const currentRecords = get().rentRollSnapshots;

            // 1. Find the source unit's CURRENT rent (Lease Rent) to carry over
            // We look for the record on the TRANSFER DATE effectively
            const sourceUnit = currentRecords.find((r: RentRollSnapshot) =>
                r.property_id === payload.propertyId &&
                r.unit_number === payload.unitNumber &&
                r.date === payload.date
            );

            // If we can't find it exactly on that date, we might need a fallback, 
            // but the UI enforces selecting a valid date range.
            // Default to 0 if something is weird, but ideally it should exist if valid.
            const leaseRent = sourceUnit?.monthly_rent || 0;
            const residentId = sourceUnit?.resident_id || 0; // Should exist if standard flow
            const residentName = sourceUnit?.resident_name || "";

            const newRecords = currentRecords.map(record => {
                const isFuture = record.date >= payload.date;
                const isProperty = record.property_id === payload.propertyId;
                if (!isFuture || !isProperty) return record;

                // Clear Source Unit
                if (record.unit_number === payload.unitNumber) {
                    return { ...record, resident_id: null, resident_name: null, lease_start: null, lease_end: null };
                }

                // Occupy Target Unit with CARRIED OVER Rent
                if (record.unit_number === payload.newUnitNumber) {
                    return {
                        ...record,
                        resident_id: residentId,
                        resident_name: residentName,
                        lease_start: payload.date,
                        lease_end: null,
                        monthly_rent: leaseRent // Preserve the lease rent
                    };
                }
                return record;
            });
            set({ rentRollSnapshots: newRecords, loading: false, success: "Transfer processed successfully", modals: { ...get().modals, transfer: false } });
        } catch (err: any) {
            set({ loading: false, error: err.message });
        }
    },

    addUnit: async (payload) => {
        set({ loading: true, error: null });
        try {
            await new Promise(resolve => setTimeout(resolve, 600));
            const currentRecords = get().rentRollSnapshots;

            // Validation: Check if unit already exists in this property
            const unitExists = currentRecords.some(r =>
                r.property_id === payload.propertyId &&
                r.unit_number === payload.unitNumber
            );

            if (unitExists) {
                throw new Error("Unit already exists in this property.");
            }

            const storeDates = get().dates;
            const datesToAdd = storeDates.filter((d: string) => d >= payload.date);

            const newEntries: RentRollSnapshot[] = datesToAdd.map((date: string) => ({
                property_id: payload.propertyId,
                property_name: get().properties.find((p: Property) => p.property_id === payload.propertyId)?.property_name || "Unknown",
                unit_number: payload.unitNumber,
                date: date,
                monthly_rent: 0, // Default to 0 (Vacant/Unpriced)
                resident_id: null,
                resident_name: null,
                lease_start: null,
                lease_end: null
            }));

            const newRecords = [...currentRecords, ...newEntries];

            set({ rentRollSnapshots: newRecords, loading: false, success: "Unit added successfully", modals: { ...get().modals, addUnit: false } });
        } catch (err: any) {
            set({ loading: false, error: err.message });
        }
    },
}));

export default useRentRollStore;
