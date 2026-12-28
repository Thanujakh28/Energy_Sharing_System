# Energy Sharing System

Updated full-stack prototype for a producer / consumer / admin energy-sharing application.

## New user flow

- Login / Register
- Registration asks only for name, email, password and role
- No House A / House B selection in the UI
- Producer workspace: Dashboard, History, Blockchain
- Consumer workspace: Dashboard, History, Blockchain
- Admin console: network overview plus access to both producer and consumer workspaces

House/device mapping remains an internal compatibility detail for the current ESP32/MQTT prototype:
- producer -> HouseA
- consumer -> HouseB

Users never select this mapping from the frontend.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_URL` in `.env` if the backend is not at `http://localhost:5000/api`.

## Backend

```bash
cd backend
npm install
npm run dev
```

Create `backend/.env` from `.env.example` with your MongoDB, JWT and MQTT settings.

## Important

The ZIP intentionally excludes `node_modules`, `.env`, and generated build folders. Install dependencies locally and add your own secrets from the example environment files.
