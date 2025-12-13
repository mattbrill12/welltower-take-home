# Rent Roll Management System - Setup Instructions

## Overview
This is a full-stack rent roll management application for tracking property occupancy, resident movements, and revenue metrics. It consists of:
- **Backend**: Express.js API with in-memory data storage (TypeScript)
- **Frontend**: React application with Shadcn UI and Tailwind CSS (TypeScript)
- **State Management**: Zustand for client-side state

## Prerequisites
- Node.js 16+ and npm 8+
- Git (optional, for cloning)

## Installation & Setup

### 1. Install Dependencies
Navigate to the project root directory and run:
```bash
npm install
npm run install-all
```

This will install dependencies for the root, backend, and frontend.

### 2. Start Both Backend and Frontend
From the project root, run:
```bash
npm run dev
```

This command uses `concurrently` to start both servers simultaneously:
- **Backend** runs on `http://localhost:5000`
- **Frontend** runs on `http://localhost:3000`

The backend loads the rent roll data from `data/rent_roll.csv` on startup.

## Project Structure

```
.
├── backend/                    # Express API server
│   ├── src/
│   │   └── index.ts           # Main server file
│   ├── data/
│   │   └── rent_roll.csv      # Rent roll dataset
│   ├── package.json
│   └── tsconfig.json
├── frontend/                   # React application
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── store/             # Zustand store
│   │   ├── lib/               # Utilities
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
├── data/                       # Original data file
├── package.json                # Root workspace config
└── SETUP.md                    # This file
```

## Features

### API Endpoints
- `GET /api/rent-roll` - Get all rent roll records
- `GET /api/rent-roll?date=YYYY-MM-DD` - Filter by date
- `GET /api/rent-roll?property_id=1` - Filter by property
- `GET /api/properties` - Get all properties
- `GET /api/dates` - Get available dates
- `POST /api/actions/move-in` - Move resident into unit
- `POST /api/actions/move-out` - Move resident out
- `POST /api/actions/transfer` - Transfer resident between units
- `POST /api/actions/update-rent` - Update rent amount

### Frontend Features
1. **Rent Roll Table**: View complete occupancy and resident information
2. **KPI Dashboard**: 
   - Overall occupancy rate
   - Occupied/vacant unit counts
   - Total monthly revenue
   - Average rent by property
   - Occupancy rate by property
3. **Filtering**: Filter by date and property
4. **Resident Actions**:
   - Move in residents to vacant units
   - Move out residents from occupied units
   - Transfer residents between units
   - Update rent amounts

## Data Flow

1. Frontend loads on `http://localhost:3000`
2. App initializes by fetching data from backend API
3. Zustand store manages all application state
4. User interactions trigger API calls which update in-memory data
5. Fresh data is fetched after each action
6. UI updates reflect changes in real-time

## Technology Stack

### Backend
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **CORS** - Cross-origin requests
- In-memory data storage (no database)

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **TypeScript** - Type safety
- **Zustand** - State management
- **Tailwind CSS** - Styling
- **Shadcn UI Components** - Pre-built UI components
- **Radix UI** - Headless UI components

## Important Notes

### Data Persistence
- All changes are stored **in-memory only**
- Data resets when the server restarts
- No persistent database is used
- This is suitable for demonstration and testing purposes

### Date Selection
- The application loads data from `2024-12-03` to `2025-03-01` (90 days)
- You can select different dates from the dropdown to view snapshots
- All actions apply changes from the selected date forward

### Unit Management
- When moving a resident in, only vacant units are available
- When moving out or updating rent, only occupied units are available
- Transfers move residents from occupied to vacant units
- All unit lists are filtered by property

## Troubleshooting

### Port Already in Use
If ports 3005 or 5005 are already in use:
- Backend: Set `PORT=5005 npm run dev -w backend`
- Frontend: Modify `vite.config.ts` server port setting

### API Connection Issues
- Ensure backend is running on `http://localhost:5000`
- Check browser console for CORS errors
- Verify the proxy configuration in `frontend/vite.config.ts`

### Data Not Loading
- Check that `backend/data/rent_roll.csv` exists
- Verify backend console for "Rent roll data loaded" message
- Clear browser cache and reload

## Development

### Backend Development
```bash
cd backend
npm run dev          # Run with ts-node
npm run build        # Compile TypeScript
npm run start        # Run compiled code
```

### Frontend Development
```bash
cd frontend
npm run dev          # Start Vite dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

## Building for Production
```bash
npm run build
```

This creates optimized builds in:
- `backend/dist/` - Compiled backend
- `frontend/dist/` - Optimized frontend bundle

## Support
For issues or questions, review the component code in `frontend/src/components/` and the API implementation in `backend/src/index.ts`.
