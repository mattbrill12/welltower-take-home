import { RentRollSnapshot } from "../types";
import rentRollDataRaw from "../data/rentRollData.json";

// We force the type here because importing JSON directly might infer a specific shape
// or we can just access properties. The file structure is { rentRollData: [...], dates: [...] }
const localData = rentRollDataRaw as { rentRollData: RentRollSnapshot[], dates: any };

export const api = {
    fetchRentRoll: async (): Promise<RentRollSnapshot[]> => {
        // Simulate async delay if desired, or just return immediately
        return Promise.resolve(localData.rentRollData);
    },
};