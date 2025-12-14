import { create } from 'zustand';
import type { RentRollRecord } from './rentRollStore';

export interface PropertyKPI {
  property_id: number;
  property_name: string;
  average_rent: number;
  occupancy_rate: number;
}

interface KPIStore {
  kpis: PropertyKPI[];
  calculateKPIs: (records: RentRollRecord[], startDate: Date, endDate: Date) => void;
}

export const useKPIStore = create<KPIStore>((set) => ({
  kpis: [],
  calculateKPIs: (records: RentRollRecord[], startDate: Date, endDate: Date) => {
    // Group records by property
    const propertiesMap = new Map<number, { name: string; records: RentRollRecord[] }>();

    records.forEach((record) => {
      if (!propertiesMap.has(record.property_id)) {
        propertiesMap.set(record.property_id, { name: record.property_name, records: [] });
      }
      propertiesMap.get(record.property_id)!.records.push(record);
    });

    // Calculate KPIs for each property
    const kpis: PropertyKPI[] = [];

    propertiesMap.forEach((propertyData, propertyId) => {
      // Calculate average rent
      const averageRent = calculateAverageRent(propertyData.records);

      // Calculate occupancy rate
      const occupancyRate = calculateOccupancyRate(propertyData.records, startDate, endDate);

      kpis.push({
        property_id: propertyId,
        property_name: propertyData.name,
        average_rent: averageRent,
        occupancy_rate: occupancyRate,
      });
    });

    set({ kpis });
  },
}));

function calculateAverageRent(records: RentRollRecord[]): number {
  // Group records by unit and month to avoid counting the same rent multiple times
  const unitMonthRents = new Map<string, Set<number>>();

  records.forEach((record) => {
    const date = new Date(record.date);
    const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const key = `${record.unit_number}-${yearMonth}`;

    if (!unitMonthRents.has(key)) {
      unitMonthRents.set(key, new Set());
    }

    // Add rent if resident is present (only one rent value per unit per month)
    if (record.resident_id !== null && record.monthly_rent > 0) {
      unitMonthRents.get(key)!.add(record.monthly_rent);
    }
  });

  // Calculate average
  let totalRent = 0;
  let count = 0;

  unitMonthRents.forEach((rents) => {
    rents.forEach((rent) => {
      totalRent += rent;
      count++;
    });
  });

  return count > 0 ? totalRent / count : 0;
}

function calculateOccupancyRate(records: RentRollRecord[], startDate: Date, endDate: Date): number {
  // Convert to Date objects if they're strings
  const start = startDate instanceof Date ? startDate : new Date(startDate);
  const end = endDate instanceof Date ? endDate : new Date(endDate);

  // Get unique units
  const units = new Set(records.map((r) => r.unit_number));
  const totalUnits = units.size;

  if (totalUnits === 0) return 0;

  // Calculate total days in period
  const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  // Count occupied days per unit
  let totalOccupiedDays = 0;

  units.forEach((unit) => {
    const unitRecords = records.filter((r) => r.unit_number === unit);
    const occupiedDays = unitRecords.filter((r) => r.resident_id !== null).length;
    totalOccupiedDays += occupiedDays;
  });

  // Occupancy rate = (sum of days occupied per unit) / (total units * days in period)
  const occupancyRate = totalOccupiedDays / (totalUnits * totalDays);
  return occupancyRate;
}
