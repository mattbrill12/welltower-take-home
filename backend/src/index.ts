import express, { Express, Request, Response } from "express";
import cors from "cors";
import * as fs from "fs";
import * as path from "path";

const app: Express = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory database
interface RentRollRecord {
  date: string;
  property_id: number;
  property_name: string;
  unit_number: string;
  resident_id: string | null;
  resident_name: string | null;
  monthly_rent: number;
}

interface Property {
  property_id: number;
  property_name: string;
}

let rentRollData: RentRollRecord[] = [];
let properties: Property[] = [];

// Load CSV data on startup
function loadData() {
  try {
    // Try to find CSV in multiple possible locations
    let csvPath = path.join(__dirname, "../data/rent_roll.csv");

    // If running from src (dev mode), adjust path
    if (!fs.existsSync(csvPath)) {
      csvPath = path.join(__dirname, "../../data/rent_roll.csv");
    }

    // If running from dist (build mode), adjust path
    if (!fs.existsSync(csvPath)) {
      csvPath = path.join(process.cwd(), "backend/data/rent_roll.csv");
    }

    // Fallback to root data directory
    if (!fs.existsSync(csvPath)) {
      csvPath = path.join(process.cwd(), "data/rent_roll.csv");
    }

    const fileContent = fs.readFileSync(csvPath, "utf-8");
    const lines = fileContent.split("\n");
    const headers = lines[0].split(",");

    // Parse CSV
    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim() === "") continue;

      const values = lines[i].split(",");
      const record: RentRollRecord = {
        date: values[0],
        property_id: parseInt(values[1]),
        property_name: values[2],
        unit_number: values[3],
        resident_id: values[4] === "" ? null : values[4],
        resident_name: values[5] === "" ? null : values[5],
        monthly_rent: parseFloat(values[6]) || 0,
      };

      rentRollData.push(record);

      // Build properties list
      if (!properties.find((p) => p.property_id === record.property_id)) {
        properties.push({
          property_id: record.property_id,
          property_name: record.property_name,
        });
      }
    }

    console.log("✓ Rent roll data loaded:", rentRollData.length, "records");
  } catch (error) {
    console.error("Error loading data:", error);
  }
}

// API Routes

// Get all rent roll records, optionally filtered by date and/or property
app.get("/api/rent-roll", (req: Request, res: Response) => {
  const { date, property_id } = req.query;

  let filtered = rentRollData;

  if (date) {
    filtered = filtered.filter((r) => r.date === date);
  }

  if (property_id) {
    filtered = filtered.filter((r) => r.property_id === parseInt(property_id as string));
  }

  res.json(filtered);
});

// Get unique dates available in the dataset
app.get("/api/dates", (req: Request, res: Response) => {
  const dates = [...new Set(rentRollData.map((r) => r.date))].sort();
  res.json(dates);
});

// Get all properties
app.get("/api/properties", (req: Request, res: Response) => {
  res.json(properties);
});

// Get rent roll data for a specific date
app.get("/api/rent-roll/date/:date", (req: Request, res: Response) => {
  const { date } = req.params;
  const filtered = rentRollData.filter((r) => r.date === date);
  res.json(filtered);
});

// Get rent roll data for a property on a specific date
app.get("/api/rent-roll/property/:propertyId/date/:date", (req: Request, res: Response) => {
  const { propertyId, date } = req.params;
  const filtered = rentRollData.filter(
    (r) => r.property_id === parseInt(propertyId) && r.date === date
  );
  res.json(filtered);
});

// Action: Move resident into unit
app.post("/api/actions/move-in", (req: Request, res: Response) => {
  const { property_id, unit_number, resident_name, move_in_date, monthly_rent } = req.body;

  // Update all records from move_in_date onwards
  const updated = rentRollData.map((record) => {
    if (
      record.property_id === property_id &&
      record.unit_number === unit_number &&
      record.date >= move_in_date
    ) {
      return {
        ...record,
        resident_id: `res-${Date.now()}`,
        resident_name,
        monthly_rent,
      };
    }
    return record;
  });

  rentRollData = updated;
  res.json({ success: true });
});

// Action: Move resident out
app.post("/api/actions/move-out", (req: Request, res: Response) => {
  const { property_id, unit_number, move_out_date } = req.body;

  // Update all records from move_out_date onwards
  const updated = rentRollData.map((record) => {
    if (
      record.property_id === property_id &&
      record.unit_number === unit_number &&
      record.date >= move_out_date
    ) {
      return {
        ...record,
        resident_id: null,
        resident_name: null,
        monthly_rent: 0,
      };
    }
    return record;
  });

  rentRollData = updated;
  res.json({ success: true });
});

// Action: Transfer resident between units
app.post("/api/actions/transfer", (req: Request, res: Response) => {
  const { property_id, from_unit, to_unit, transfer_date } = req.body;

  // Get resident info from source unit
  const sourceRecord = rentRollData.find(
    (r) =>
      r.property_id === property_id &&
      r.unit_number === from_unit &&
      r.date === transfer_date &&
      r.resident_id
  );

  if (!sourceRecord) {
    return res.status(404).json({ error: "Source resident not found" });
  }

  // Update both units from transfer date onwards
  const updated = rentRollData.map((record) => {
    if (record.date < transfer_date) return record;

    // Move out from source unit
    if (record.property_id === property_id && record.unit_number === from_unit) {
      return {
        ...record,
        resident_id: null,
        resident_name: null,
        monthly_rent: 0,
      };
    }

    // Move in to destination unit
    if (record.property_id === property_id && record.unit_number === to_unit) {
      return {
        ...record,
        resident_id: sourceRecord.resident_id,
        resident_name: sourceRecord.resident_name,
        monthly_rent: sourceRecord.monthly_rent,
      };
    }

    return record;
  });

  rentRollData = updated;
  res.json({ success: true });
});

// Action: Update rent
app.post("/api/actions/update-rent", (req: Request, res: Response) => {
  const { property_id, unit_number, new_rent, effective_date } = req.body;

  const updated = rentRollData.map((record) => {
    if (
      record.property_id === property_id &&
      record.unit_number === unit_number &&
      record.date >= effective_date &&
      record.resident_id
    ) {
      return {
        ...record,
        monthly_rent: new_rent,
      };
    }
    return record;
  });

  rentRollData = updated;
  res.json({ success: true });
});

// Start server
loadData();
app.listen(PORT, () => {
  console.log(`\n🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints:`);
  console.log(`   GET  /api/rent-roll`);
  console.log(`   GET  /api/properties`);
  console.log(`   GET  /api/dates\n`);
});

export default app;
