# Zoryan Finance Dashboard

A small React + Vite finance dashboard built for a frontend evaluation task. The app focuses on clean UI, readable data presentation, and practical dashboard interactions without depending on a backend.

## What this includes

- Summary cards for total balance, latest month income, latest month expenses, and savings rate
- A custom SVG balance trend chart
- A custom categorical spending breakdown for trailing 90-day expenses
- A searchable, filterable, and sortable transactions ledger
- Frontend-only role simulation
  - `Viewer` can inspect data
  - `Admin` can add and edit transactions
- Insights cards with simple observations from the dataset
- Local storage persistence for selected role and transaction updates
- Responsive layout for desktop, tablet, and mobile screens
- Empty states for filtered results

## State management approach

The app uses `useReducer` for UI and transaction state so the main behaviors stay centralized and easy to reason about:

- transactions dataset
- selected role
- filters
- sort controls
- modal state for add/edit actions

Derived dashboard values like summaries, insights, chart series, and breakdowns are calculated through helper utilities in `src/utils/finance.js`.

## Project structure

```text
src/
  components/
  data/
  utils/
  App.jsx
  App.css
  index.css
```

## Run locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Lint the code:

```bash
npm run lint
```

## Assumptions

- Data is mock frontend data only.
- Currency is shown in INR for a finance-dashboard feel that matches the sample context.
- The “latest month” cards use the most recent month present in the mock data.
- Role switching is intentionally simulated on the client for demonstration purposes.

## Notes for reviewers

I kept the implementation dependency-light and built the charts with plain React + SVG instead of using a charting library. That keeps the project easy to read while still showing component structure, state handling, and interaction design.
