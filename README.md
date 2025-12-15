# Welltower Frontend Engineering Assessment

## Overview

Welcome to the Welltower technical assessment! This project evaluates your ability to work with real-world senior living data and build an interactive rent roll management interface.

**Time estimate:** 2-3 hours (You can spend as much time as you like; however, we don’t expect it to take more than three hours.)
**Tech stack:** React for frontend, Node.js (or equivalent) for API. Use any libraries/frameworks you're comfortable with.

PLEASE write instructions on how to run your code. Your code should run on multiple platforms, as reviewers may have different environments. There should be a README.md file in the root directory of your project which explains how to do this as well as your assumptions and thought process. We are assessing your understanding of the business context, your approach to building intuitive user interfaces, code structure and reviewability, and your ability to handle state management. We expect you to define reasonable data validations based on what would make sense for real-world properties.

It is fine if you are not able to implement everything discussed. You can address any shortcomings or follow-ons in your README. **You are not required to implement all actions or KPIs** - focus on quality over quantity and choose the features that best demonstrate your skills.

---

## Context

Your project relates to multifamily commercial real estate. Multifamily buildings have a single owner that manages the property and many units within the property. A typical multifamily building can have anywhere from 4 to 1000 units in it. Each unit is rented out individually to residents.

Property management software helps track which properties are under management, what units are within each property, and who the current residents are. Core functionality includes moving residents into units, moving residents out, transferring residents between units, and managing rent changes over time (such as annual rent increases).

The primary operational report in property management is the **rent roll**. A rent roll is a daily snapshot showing the complete occupancy and revenue status of a property. It's the single source of truth for operations and drives financial reporting and business decisions. Rent rolls are used to generate key metrics that reveal occupancy trends, resident movements, and revenue performance.

**For this assessment**, we've provided a complete rent roll dataset in `data/rent_roll.csv` covering 90 days of operations (December 3, 2024 - March 1, 2025) across three properties with 150 total units. Your task is to build an interface that allows users to view and interact with this data.

---

## What You Are Building

You will build a full-stack application with three main components:

### 1. Simple API (Node.js or equivalent)
Build a lightweight API with the following endpoint(s):
- Returns the rent roll data from the provided CSV file (`data/rent_roll.csv`)
- Optional: Additional endpoints to support the actions you choose to implement (e.g., move-in, move-out, rent increase)

The API should at least:
- Read and parse the rent roll CSV file provided
- Return data in JSON format

### 2. React Frontend
Build a React application that:
- Calls your API to fetch the rent roll data
- Displays the rent roll in a user-friendly interface (table, cards, or other appropriate format)
- Provides appropriate data filtering
- Shows key property information (property name, unit number, resident name, rent)
- Provides a clean, intuitive user experience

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

#### Required: Implement At Least 2 Actions
Choose and implement **at least 2** of the following actions (you may implement more if time allows)

**Note**: Actions do not need to be connected to the API backend. You may use React Context, local state, or localStorage to manage changes. Focus on demonstrating clean state management and UI/UX rather than backend integration.

1. **Move a resident into a vacant unit**
   - Allow user to select a vacant unit and add a new resident
   - Capture: resident name, move-in date, monthly rent
   - Update the rent roll to reflect the change

2. **Move a resident out**
   - Allow user to select an occupied unit and move the resident out
   - Capture: move-out date
   - Update the rent roll to show the unit as vacant

3. **Add a new unit**
   - Allow user to add a new unit to a property
   - Capture: property, unit number
   - Unit should appear in the rent roll as vacant

4. **Move a resident from one unit to another**
   - Allow user to transfer a resident between units
   - Capture: new unit, transfer date
   - Update both units in the rent roll

5. **Increase resident rents**
   - Allow user to apply a rent increase to one or more residents
   - Capture: new rent amount or percentage increase
   - Update the rent roll with new rent values


## Evaluation Criteria

We will evaluate your submission based on:
1. **Code quality** - Clean, readable, well-organized code
2. **User experience** - Intuitive interface, clear visual hierarchy, good usability
3. **Functionality** - Do the implemented features work correctly?
4. **State management** - How well do you handle data flow and updates?
5. **Understanding of business context** - Do your design decisions make sense for property management?
6. **Documentation** - Clear README with setup instructions and explanation of your approach

---

Good luck! 🚀
