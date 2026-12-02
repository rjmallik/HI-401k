# Human Interest 401(k) Contribution Page

This project is a full-stack demo of a 401(k) contribution page. It uses a React + Vite single-page frontend and a Node.js Express backend. The application loads mock user data, allows the user to adjust contribution settings, shows live retirement projections, and saves updates to a backend API. The entire project runs locally using Node and npm.

------------------------------------------------------------
## Project Structure

```
hi-401k/
    backend - Express API
    frontend - React SPA (Vite)
```

------------------------------------------------------------

## Requirements

- Node.js (version 18 or higher)
- npm

------------------------------------------------------------

## Running the Backend

Open a terminal and run:

cd backend
npm install
npm run dev

The backend will start at:

http://localhost:4000

Keep this terminal window open.

------------------------------------------------------------

## Running the Frontend

Open a second terminal and run:

cd frontend
npm install
npm run dev

The frontend will start at:

http://localhost:5173

Open this URL in your browser.

------------------------------------------------------------

## API

- `GET /api/health` — returns `{"ok": true}` (uptime check).
- `GET /api/contribution` — current contribution settings, snapshot, and
  projection assumptions (retirement age 65, 5% annual return).
- `POST /api/contribution` — save a contribution selection
  (`contributionType`: `"percent"` | `"dollar"`, `contributionValue`).
  Percent must be 0–50, dollar must be 0–5000 per paycheck. Optional
  snapshot fields (`age`, `salary`, `ytdContribution`, `currentBalance`,
  `payPeriodsPerYear`) update only when they are valid numbers; invalid
  ones are ignored.

By default the frontend talks to `http://localhost:4000`. Point it at a
different backend with:

```sh
VITE_API_BASE=http://localhost:4000 npm run dev
```

------------------------------------------------------------

## Tests

Backend tests use Node's built-in runner (no extra dependencies):

```sh
cd backend
npm test
```

They start the server on an ephemeral port and exercise the API over
HTTP, plus unit-test the projection math in
`frontend/src/projection.js` against hardcoded expected values.

Frontend checks:

```sh
cd frontend
npm run build
npm run lint
```

------------------------------------------------------------

## Honest limits

- All data is mock, not real accounts: one hardcoded user
  (`mock-user-123`) with made-up salary, balance, and YTD numbers.
- State lives in memory on the backend and resets when the server
  restarts. There is no database and no authentication.
- Projections assume a constant salary and a fixed 5% annual return
  until age 65. They ignore taxes, fees, inflation, employer match,
  and contribution limits, so treat them as rough illustrations, not
  financial advice.

------------------------------------------------------------

## Saving Data

All snapshot and contribution information is stored in an in-memory object on the backend.
When the user clicks "Save contribution rate", the frontend sends updated values to the backend using:

POST /api/contribution

Because the backend uses in-memory storage, data resets when the backend server restarts.

------------------------------------------------------------

## Summary

To run the application:

1. Start the backend using "npm run dev" inside the backend folder.
2. Start the frontend using "npm run dev" inside the frontend folder.
3. Open http://localhost:5173 in your browser.

The application will be fully functional and ready to use.
