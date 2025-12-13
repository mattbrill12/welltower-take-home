# Quick Start Guide

## 30-Second Setup

1. **Install dependencies:**
   ```bash
   npm install && npm run install-all
   ```

2. **Start both servers:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## What You Get

### Dashboard Features
- **Occupancy Rates** - See which properties are full or have vacancies
- **Revenue Metrics** - Track total monthly rent across properties
- **Unit Status** - View occupied vs vacant units at a glance

### Resident Management Actions
- **Move In** - Add new residents to vacant units
- **Move Out** - Remove residents from units
- **Transfer** - Move residents between units within a property
- **Update Rent** - Change monthly rent amounts

### Data Filtering
- Select any date from Dec 3, 2024 to Mar 1, 2025
- Filter by property to see specific building data
- Real-time KPI updates based on filters

## File Locations

- **Backend Server:** `backend/src/index.ts`
- **Frontend App:** `frontend/src/App.tsx`
- **Rent Roll Data:** `backend/data/rent_roll.csv`
- **State Management:** `frontend/src/store/rentRollStore.ts`
- **UI Components:** `frontend/src/components/`

## API Quick Reference

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/rent-roll` | GET | Get all rent roll data |
| `/api/properties` | GET | Get list of properties |
| `/api/dates` | GET | Get available dates |
| `/api/actions/move-in` | POST | Move resident in |
| `/api/actions/move-out` | POST | Move resident out |
| `/api/actions/transfer` | POST | Transfer resident |
| `/api/actions/update-rent` | POST | Update rent amount |

## Tech Stack Summary

**Backend:** Express + TypeScript (in-memory)
**Frontend:** React + TypeScript + Tailwind + Shadcn UI
**State:** Zustand

## Common Commands

```bash
# Install everything
npm run install-all

# Start development (both servers)
npm run dev

# Build for production
npm run build

# Run only backend
npm --prefix backend run dev

# Run only frontend
npm --prefix frontend run dev
```

## Troubleshooting

**Port already in use?**
- Change `PORT=5005` in `backend/src/index.ts`
- Change port in `frontend/vite.config.ts`

**Backend not connecting?**
- Ensure backend is running on port 5000
- Check `vite.config.ts` proxy settings

**Data not loading?**
- Verify `backend/data/rent_roll.csv` exists
- Check backend console for "data loaded" message
- Restart both servers

## Key Features Implemented

✅ Complete rent roll table with filtering
✅ KPI dashboard (occupancy, revenue, averages)
✅ Move-in/move-out operations
✅ Resident transfers between units
✅ Rent updates with effective dates
✅ Date-based historical snapshots
✅ Property-level filtering
✅ Responsive UI with Tailwind CSS
✅ Type-safe with TypeScript
✅ In-memory data persistence (session)

## Data Notes

- All changes are in-memory only
- Data resets on server restart
- Changes apply from selected date forward
- 90 days of data (Dec 3, 2024 - Mar 1, 2025)
- 3 properties with 150 total units

## Next Steps

1. Open http://localhost:3000
2. Browse the rent roll table
3. Check the KPI dashboard
4. Try moving a resident in/out
5. Update some rent amounts
6. Use filters to view different dates/properties

Enjoy exploring the Rent Roll Management System! 🏘️
