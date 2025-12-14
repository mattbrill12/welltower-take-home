import express, { Express, Request, Response } from "express";
import cors from "cors";
import * as fs from "fs";
import * as path from "path";
import csv from "csv-parser";

const app: Express = express();
const PORT = process.env.PORT;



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

let rentRollData: RentRollRecord[] = [];

function parseRecord(data: any): RentRollRecord {
  return {
    date: data.date,
    property_id: parseInt(data.property_id),
    property_name: data.property_name,
    unit_number: data.unit_number,
    resident_id: data.resident_id === "" ? null : data.resident_id,
    resident_name: data.resident_name === "" ? null : data.resident_name,
    monthly_rent: parseFloat(data.monthly_rent) || 0,
  };
}

// Load CSV data on startup
async function loadData() {
  return new Promise<void>((resolve, reject) => {
    const csvPath = path.join(__dirname, "../../data/rent_roll.csv");

    fs.createReadStream(csvPath)
      .pipe(csv())
      .on("data", (data) => {
        rentRollData.push(parseRecord(data));
      })
      .once("end", () => {
        console.log("✓ Rent roll data loaded:", rentRollData.length, "records");
        resolve();
      })
      .once("error", (error) => {
        console.error("Error loading data:", error);
        reject(error);
      });
  });
}

// API Routes

// Get all rent roll records
app.get("/api/rent-roll", (_req: Request, res: Response) => {
  res.json(rentRollData);
});


// Start server
loadData().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀 Backend server running on http://localhost:${PORT}`);
    console.log(`📊 API endpoints:`);
    console.log(`   GET  /api/rent-roll`);
  });
});

export default app;
