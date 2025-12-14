import { create } from 'zustand';
import type { RentRollRecord } from './rentRollStore';

export interface PropertyKPI {
  property_id: number;
  property_name: string;
  average_rent: number;
  occupancy_rate: number;
  moveIns: number;
}

interface PropertyMonthlyMoveIns {
  property_id: number;
  property_name: string;
  count: number;
}

interface MonthlyMoveIns {
  month: string;
  properties: PropertyMonthlyMoveIns[];
}

interface KPIStore {
  kpis: PropertyKPI[];
  monthlyMoveIns: MonthlyMoveIns[];
  calculateKPIs: (records: RentRollRecord[], startDate: Date, endDate: Date) => void;
}

export const useKPIStore = create<KPIStore>((set) => ({
  kpis: [],
  monthlyMoveIns: [],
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

      // Calculate move-ins for this property
      const moveIns = calculateMoveInsForProperty(propertyData.records);

      kpis.push({
        property_id: propertyId,
        property_name: propertyData.name,
        average_rent: averageRent,
        occupancy_rate: occupancyRate,
        moveIns,
      });
    });

    // Calculate monthly move-ins across all properties
    const monthlyMoveIns = calculateMonthlyMoveIns(records, startDate, endDate);

    set({ kpis, monthlyMoveIns });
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

function calculateMoveInsForProperty(records: RentRollRecord[]): number {
  // Group records by unit
  const unitRecordsMap = new Map<string, RentRollRecord[]>();
  records.forEach((record) => {
    if (!unitRecordsMap.has(record.unit_number)) {
      unitRecordsMap.set(record.unit_number, []);
    }
    unitRecordsMap.get(record.unit_number)!.push(record);
  });

  let moveInCount = 0;
  const countedMoveIns = new Set<string>();

  unitRecordsMap.forEach((unitRecords) => {
    // Sort by date
    const sortedRecords = unitRecords.sort((a, b) => {
      const dateA = a.date instanceof Date ? a.date.getTime() : new Date(a.date).getTime();
      const dateB = b.date instanceof Date ? b.date.getTime() : new Date(b.date).getTime();
      return dateA - dateB;
    });

    // Find the first time a unit has a resident with rent
    for (const record of sortedRecords) {
      // Move-in detected: unit has resident_id, resident_name, and monthly_rent > 0
      if (record.resident_id !== null && record.resident_name !== null && record.monthly_rent > 0) {
        const moveInKey = `${record.unit_number}-${record.resident_id}`;
        
        // Only count if we haven't already counted this resident moving into this unit
        if (!countedMoveIns.has(moveInKey)) {
          moveInCount++;
          countedMoveIns.add(moveInKey);
        }
        break; // Stop looking for this unit, we found the first move-in
      }
    }
  });

  return moveInCount;
}

function calculateMonthlyMoveIns(records: RentRollRecord[], startDate: Date, endDate: Date): MonthlyMoveIns[] {
  if (records.length === 0) return [];

  // Convert to Date objects if needed
  const start = startDate instanceof Date ? startDate : new Date(startDate);
  const end = endDate instanceof Date ? endDate : new Date(endDate);

  // Generate all months in the period
  const allMonths: string[] = [];
  const currentMonth = new Date(start.getFullYear(), start.getMonth());
  while (currentMonth <= end) {
    const monthKey = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}`;
    allMonths.push(monthKey);
    currentMonth.setMonth(currentMonth.getMonth() + 1);
  }

  // Group records by unit
  const unitRecordsMap = new Map<string, RentRollRecord[]>();
  records.forEach((record) => {
    if (!unitRecordsMap.has(record.unit_number)) {
      unitRecordsMap.set(record.unit_number, []);
    }
    unitRecordsMap.get(record.unit_number)!.push(record);
  });

  // Count move-ins by month and property
  const monthlyMoveInsMap = new Map<string, Map<number, { name: string; count: number }>>();
  const countedMoveIns = new Set<string>();

  // Initialize all months with empty property maps
  allMonths.forEach(month => {
    monthlyMoveInsMap.set(month, new Map());
  });

  unitRecordsMap.forEach((unitRecords) => {
    // Sort by date
    const sortedRecords = unitRecords.sort((a, b) => {
      const dateA = a.date instanceof Date ? a.date.getTime() : new Date(a.date).getTime();
      const dateB = b.date instanceof Date ? b.date.getTime() : new Date(b.date).getTime();
      return dateA - dateB;
    });

    // Find the first time a unit has a resident with rent
    for (const record of sortedRecords) {
      // Move-in detected: unit has resident_id, resident_name, and monthly_rent > 0
      if (record.resident_id !== null && record.resident_name !== null && record.monthly_rent > 0) {
        const currentDate = record.date instanceof Date ? record.date : new Date(record.date);
        const monthKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
        const moveInKey = `${record.unit_number}-${record.resident_id}`;
        
        // Only count if we haven't already counted this resident moving into this unit
        if (!countedMoveIns.has(moveInKey)) {
          const propertyMap = monthlyMoveInsMap.get(monthKey)!;
          if (!propertyMap.has(record.property_id)) {
            propertyMap.set(record.property_id, { name: record.property_name, count: 0 });
          }
          const propData = propertyMap.get(record.property_id)!;
          propData.count++;
          countedMoveIns.add(moveInKey);
        }
        break; // Stop looking for this unit, we found the first move-in
      }
    }
  });

  // Convert to array and maintain month order, with properties sorted by ID
  return allMonths.map(month => {
    const propertyMap = monthlyMoveInsMap.get(month)!;
    const properties = Array.from(propertyMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([id, data]) => ({
        property_id: id,
        property_name: data.name,
        count: data.count,
      }));
    return { month, properties };
  });
}
