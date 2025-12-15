# Quick Start Guide - Rent Roll Management System

## 🚀 Get Running in 2 Minutes

### Step 1: Install Dependencies
```bash
# macOS/Linux (automatic)
chmod +x setup.sh
./setup.sh

# Windows (automatic)
setup.bat

# OR Manual
cd server && npm install && cd ../client && npm install
```

### Step 2: Start Backend
```bash
cd server
npm start
```
✅ Runs on http://localhost:5002

### Step 3: Start Frontend
```bash
cd client
npm start
```
✅ Opens http://localhost:3000 automatically

## 🎯 What You Can Do

### View Rent Roll
1. Select a property from the dropdown
2. Select a date
3. See all units with occupancy status and rent
4. Click column headers to sort

### Manage Residents
1. Click **+ Move In** on a vacant unit
2. Enter resident name, date, rent
3. Unit updates immediately
4. OR click **Move Out** on occupied unit
5. OR click **Adjust Rent** to change monthly rent
6. OR click **Transfer** to move between units

### View Analytics
1. Click **KPI Dashboard** tab
2. Select date range
3. See occupancy rates and average rent
4. Compare properties side-by-side

## 📊 Sample Data

- **3 Properties:** Sunset Gardens, Meadowbrook Senior Living, Oakwood Care Community
- **150 Units:** 50 per property
- **90 Days:** Dec 3, 2024 - Mar 1, 2025
- **Rent Range:** $3,000 - $7,000/month

## 🔍 Key Features

✅ Real-time rent roll viewing
✅ Occupancy metrics and KPIs
✅ Move-in/move-out management
✅ Rent adjustments (fixed or percentage)
✅ Resident transfers between units
✅ Date and property filtering
✅ Sortable data tables
✅ Mobile-responsive design
✅ Success/error notifications

## 📱 Responsive Design

- Desktop: Full layout with all features
- Tablet: Optimized grid layout
- Mobile: Single column, touch-friendly buttons

## ❓ Troubleshooting

### Port Already in Use
```bash
# Change ports in:
# Server: server/index.js (change PORT constant)
# Client: set PORT=3001 before npm start
```

### Module Not Found
```bash
# Reinstall dependencies
cd server && rm -rf node_modules && npm install
cd ../client && rm -rf node_modules && npm install
```

### CSV Not Loading
- Verify `data/rent_roll.csv` exists
- Check server console for errors
- Restart both servers

### CORS Errors
- Ensure backend runs on localhost:5002
- Frontend should run on localhost:3000
- Check browser console for details

## 📚 Documentation

- **IMPLEMENTATION_README.md** - Full technical guide
- **SUMMARY.md** - Implementation overview
- **README.md** - Original requirements

## 🔧 Technology Stack

**Backend:** Node.js + Express.js
**Frontend:** React 18
**Data:** CSV parsing
**Styling:** Pure CSS (responsive)

## 💡 Pro Tips

1. **Date Selection:** Latest date (Mar 1, 2025) is pre-selected
2. **Default Property:** First property auto-selected on load
3. **Occupancy Rate:** Shows as percentage in KPI dashboard
4. **Rent Changes:** Apply from specified date forward
5. **No Data Loss:** Keep both terminals running while testing

## ✨ What's New Since Original CSV

- All actions are real-time in the UI
- Rent roll updates immediately after actions
- KPI metrics auto-calculate
- Success notifications confirm changes
- Error messages guide you if something's wrong

## 📈 Example Workflow

1. Open http://localhost:3000
2. View rent roll for "Sunset Gardens" on latest date
3. Click "+ Move In" on a vacant unit (red)
4. Enter: "Jane Smith", "2025-02-15", "5500"
5. See unit turn green (occupied)
6. Switch to KPI Dashboard
7. Watch occupancy rate increase
8. Click "Adjust Rent" to change to $5800
9. See the change highlighted

## 🎓 Learning Outcomes

This system demonstrates:
- Full-stack development (React + Node.js)
- REST API design
- Real-world business logic
- Responsive UI/UX
- State management
- Form handling and validation
- Data visualization
- Component architecture

---

**Ready to explore?** Head to http://localhost:3000 and start managing properties! 🏢