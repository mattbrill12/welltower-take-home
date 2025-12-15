export interface RentRollSnapshot {
    date: string;
    property_id: number;
    property_name: string;
    unit_number: string;
    resident_id: number | string | null;
    resident_name: string | null;
    monthly_rent: number;
}

export interface Property {
    property_id: number;
    property_name: string;
}

export interface KPI {
    property_id: number;
    property_name: string;
    average_rent: number;
    occupancy_rate: string;
    total_units: number;
    occupied_units: number;
}

export interface MovementData {
    property_id: number;
    property_name: string;
    moveIns: number;
    moveOuts: number;
}