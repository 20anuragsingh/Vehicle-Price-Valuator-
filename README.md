# Vehicle Price Valuator

A clean, modern web application for estimating vehicle resale prices in **INR (₹)**, built with **React.js**, **Node.js**, and **Graftcode** for direct backend-to-frontend integration without manual REST API endpoints or fetch boilerplate.

> **Demo Disclaimer:** All valuations are calculated using a simplified demo depreciation algorithm for prototype and demonstration purposes only. They do not represent actual market prices or certified vehicle appraisals.

---

## Project Structure

```text
Vehicle-Price-Valuator-/
├── backend/
│   ├── index.js          # Node.js service exposing predictVehiclePrice
│   └── package.json      # Backend package & Graftcode scripts
└── frontend/
    ├── index.html
    ├── package.json      # React + Vite + @graft/npm-vehicle-price-valuator-backend
    ├── vite.config.js    # Vite config with Node polyfills & crypto shim for Graftcode
    ├── scripts/
    │   └── smoke.mjs     # Lightweight Graftcode invocation smoke script
    └── src/
        ├── graft/
        │   └── config.js # Graftcode host configuration & service export
        ├── shims/
        │   └── crypto.js # Browser crypto.randomUUID shim
        ├── App.jsx       # Vehicle Details form & Estimated Price result card
        ├── index.css     # Clean white & green responsive styling
        └── main.jsx
```

---

## How Graftcode Integration Works

1. **Backend (`backend/index.js`)**: Exposes `predictVehiclePrice(brand, model, year, kilometersDriven, fuelType, transmission, condition)` as a plain Node.js function (and static method on `VehicleValuatorService`). No Express routes, controllers, or REST serialization code are needed.
2. **Graftcode Gateway (`gg`)**: Hosts the Node.js module over WebSockets (`ws://localhost:8080/ws`) and generates the typed client package (`@graft/npm-vehicle-price-valuator-backend`).
3. **Frontend (`frontend/src/graft/config.js`, `frontend/src/App.jsx`)**: Configures `GraftConfig.host` and calls `predictVehiclePrice(...)` directly as an async local function.

---

## Running Locally

### Prerequisites
- Node.js 22+
- Graftcode Gateway (`gg`) installed (`curl -fsSL https://grft.dev/get | sh`)

### 1. Start the Graftcode Backend Gateway
From the repository root:

```bash
gg --runtime nodejs --modules ./backend --port 8080 --httpPort 8081 --corsAllowedOrigins=*
```

*(If running completely offline without uploading metadata to GSMU, pass `--GSMU=0`.)*

### 2. Start the React Frontend
In a separate terminal:

```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Optional: Regenerate the Graft Client Package
If you modify the backend function signature:

```bash
gg --runtime nodejs --modules ./backend --graftOnly
```

Copy the generated `npm install --registry ... @graft/npm-vehicle-price-valuator-backend@...` command from the output and run it inside `frontend/`.
