

### . React Frontend
Build a React application that:
- Calls your API to fetch the rent roll data
- Displays the rent roll in a user-friendly interface (table, cards, or other appropriate format)
- Provides appropriate data filtering
- Shows key property information (property name, unit number, resident name, rent)
- Provides a clean, intuitive user experience
- Stores the data in Zustand all the calculation is in the Frontend

### 3. Interactive Features

#### Required: KPI Dashboard
Display at least **2-3 KPIs** alongside your rent roll interface

**Note**: Rent roll is a daily snapshot of data. Ideally the user will want to be able to see these KPI's for a specified period of time, or trended over a period of time. We often like to compare KPI's between properties to see how they are performing relative to each other. 

- **Average rent by property** - Calculate and display the average monthly rent for each property
- **Occupancy rate by property** - Show the percentage of occupied units per property
  - Occupancy rate = (sum of days occupied per unit) / (total units * days in period)
  - For example, in a 30 day month, if a property has 50 units and 39 are occupied for 30 days and 2 are occupied for 15 days, the occupancy rate = ((39 * 30) + (2 * 15)) / (50 * 30) = 0.8
- **Number of move-ins for the month** - Count residents who moved in during the current month
- **Number of move-outs for the month** - Count residents who moved out during the current month


