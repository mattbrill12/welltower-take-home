
import { RentRollSnapshot, KPI, MovementData } from "../types";

interface FilterOptions {
    propertyId: number | null;
    startDate: string | null;
    endDate: string | null;
}

/**
 * Calculates aggregated KPIs (Occupancy, Rent) per property over the selected time window.
 */
export const calculateKPIs = (
    records: RentRollSnapshot[],
    { propertyId, startDate, endDate }: FilterOptions
): KPI[] => {
    // 1. Filter
    let filtered = records;
    if (propertyId) filtered = filtered.filter(r => r.property_id === propertyId);
    if (startDate) filtered = filtered.filter(r => r.date >= startDate);
    if (endDate) filtered = filtered.filter(r => r.date <= endDate);

    if (filtered.length === 0) return [];

    // 2. Group by Property
    const propertyMap = new Map<number, {
        name: string;
        totalUnitDays: number;
        occupiedUnitDays: number;
        totalRentRevenue: number;
    }>();

    filtered.forEach(r => {
        const pid = r.property_id;
        if (!propertyMap.has(pid)) {
            propertyMap.set(pid, {
                name: r.property_name,
                totalUnitDays: 0,
                occupiedUnitDays: 0,
                totalRentRevenue: 0
            });
        }
        const stats = propertyMap.get(pid)!;
        stats.totalUnitDays += 1;
        if (r.resident_id) {
            stats.occupiedUnitDays += 1;
            stats.totalRentRevenue += r.monthly_rent;
        }
    });

    // 3. Compute Averages
    const kpis: KPI[] = Array.from(propertyMap.entries()).map(([pid, stats]) => {
        const occupancyRate = stats.totalUnitDays > 0
            ? (stats.occupiedUnitDays / stats.totalUnitDays) * 100
            : 0;

        const averageRent = stats.occupiedUnitDays > 0
            ? stats.totalRentRevenue / stats.occupiedUnitDays
            : 0;

        const propertyRecords = filtered.filter(r => r.property_id === pid);
        const uniqueUnits = new Set(propertyRecords.map(r => r.unit_number)).size;
        const occupiedUnits = Math.round((occupancyRate / 100) * uniqueUnits);

        return {
            property_id: pid,
            property_name: stats.name,
            average_rent: Math.round(averageRent),
            occupancy_rate: occupancyRate.toFixed(2),
            total_units: uniqueUnits,
            occupied_units: occupiedUnits
        };
    });

    return kpis;
};

/**
 * Calculates daily occupancy trends for the charts.
 */
export const calculateDailyTrends = (
    records: RentRollSnapshot[],
    { propertyId, startDate, endDate }: FilterOptions
): any[] => {
    // 1. Filter
    let filtered = records;
    if (propertyId) filtered = filtered.filter(r => r.property_id === propertyId);
    if (startDate) filtered = filtered.filter(r => r.date >= startDate);
    if (endDate) filtered = filtered.filter(r => r.date <= endDate);

    // 2. Group by Date
    const dateMap = new Map<string, RentRollSnapshot[]>();
    filtered.forEach(r => {
        if (!dateMap.has(r.date)) dateMap.set(r.date, []);
        dateMap.get(r.date)!.push(r);
    });

    // 3. Compute Daily Stats
    const trends = Array.from(dateMap.entries())
        .map(([date, dayRecords]) => {
            const total = dayRecords.length;
            const occupied = dayRecords.filter(r => r.resident_id).length;
            const occupancyRate = total > 0 ? (occupied / total) * 100 : 0;

            // Breakdown by property
            const breakdownMap = new Map<string, { total: number, occupied: number }>();
            dayRecords.forEach(r => {
                const pname = r.property_name;
                if (!breakdownMap.has(pname)) breakdownMap.set(pname, { total: 0, occupied: 0 });
                const p = breakdownMap.get(pname)!;
                p.total++;
                if (r.resident_id) p.occupied++;
            });

            const breakdown = Array.from(breakdownMap.entries()).map(([name, stats]) => ({
                name,
                occupancy: stats.total > 0 ? parseFloat(((stats.occupied / stats.total) * 100).toFixed(1)) : 0
            }));

            return {
                date,
                occupancyRate: parseFloat(occupancyRate.toFixed(1)),
                breakdown
            };
        })
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return trends;
};

/**
 * Infers move-ins and move-outs by detecting resident changes between consecutive days.
 */
export const inferMovements = (
    records: RentRollSnapshot[],
    { propertyId, startDate, endDate }: FilterOptions
): MovementData[] => {
    let filtered = records;
    if (propertyId) filtered = filtered.filter(r => r.property_id === propertyId);

    // Group by Unit (Property + Unit)
    const unitMap = new Map<string, RentRollSnapshot[]>();
    const getUnitKey = (r: RentRollSnapshot) => `${r.property_id}-${r.unit_number}`;

    filtered.forEach(r => {
        const key = getUnitKey(r);
        if (!unitMap.has(key)) unitMap.set(key, []);
        unitMap.get(key)!.push(r);
    });

    // Initialize stats
    const propertyStats = new Map<number, { name: string, moveIns: number, moveOuts: number }>();

    // Helper to init property stats
    const initProp = (pid: number, name: string) => {
        if (!propertyStats.has(pid)) propertyStats.set(pid, { name, moveIns: 0, moveOuts: 0 });
    };

    unitMap.forEach((snapshots) => {
        // Sort by date
        snapshots.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        for (let i = 1; i < snapshots.length; i++) {
            const prev = snapshots[i - 1];
            const curr = snapshots[i];

            // Check if 'curr' is within the requested window
            if (startDate && curr.date < startDate) continue;
            if (endDate && curr.date > endDate) continue;

            // Detect gaps? If dates are not consecutive, strictly speaking we missed info. 
            // We'll assume records are roughly daily or contiguous enough.

            const prevRes = prev.resident_id;
            const currRes = curr.resident_id;
            const pid = curr.property_id;
            initProp(pid, curr.property_name);
            const stats = propertyStats.get(pid)!;

            if (prevRes !== currRes) {
                if (!prevRes && currRes) {
                    // Vacant -> Occupied = Move In
                    stats.moveIns++;
                } else if (prevRes && !currRes) {
                    // Occupied -> Vacant = Move Out
                    stats.moveOuts++;
                } else if (prevRes && currRes) {
                    // Resident A -> Resident B = Move Out + Move In
                    stats.moveOuts++;
                    stats.moveIns++;
                }
            }
        }
    });

    return Array.from(propertyStats.entries()).map(([pid, stats]) => ({
        property_id: pid,
        property_name: stats.name,
        moveIns: stats.moveIns,
        moveOuts: stats.moveOuts
    }));
};
