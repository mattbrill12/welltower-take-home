# Submission: Rent Roll Manager

## Setup Instructions

### Prerequisites
- Node.js (v14+ recommended)
- npm or yarn

### Running the Application

This project consists of a frontend (React) and a backend (Node/Express). You need to run both terminals.

1. **Start the API Server**
   ```bash
   cd server
   npm install
   npm start
   ```
   Server will run on `http://localhost:5000`.

2. **Start the React Client**
   ```bash
   cd ui
   npm install
   npm start
   ```
   Client will run on `http://localhost:3000`.

## Architecture & Approach

### State Management
- Used **Zustand** for state management to handle the global Rent Roll state, filters, and modal visibility without prop drilling.
- Centralized API calls within the store for cleaner component logic.

### UI/UX Design
- **Unified Dashboard**: Removed separate tabs to provide a consolidated view of "Performance Overview" (KPIs) and "Rent Roll" (Details).
- **Interactive Modals**: Implemented actions (Move In, Move Out, Rent Increase, Transfer) via modals to maintain context.
- **Feedback**: Added clear success/error alerts.

### Assumptions
- **Rent Roll Snapshot**: Treated the main table as a daily snapshot. Historical data is aggregated into KPIs.
- **Movements**: "Move Ins" and "Move Outs" KPIs are calculated based on the selected month's activity.
- **Validations**: UI prevents invalid actions (e.g., cannot move a resident into an already occupied unit).

## Testing
- Added unit tests for `KPISummary` component.
- Run tests via:
  ```bash
  cd ui
  npm test
  ```
