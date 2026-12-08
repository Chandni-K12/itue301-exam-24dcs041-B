# MediSlot Clinic Appointment Booking System

ITUE301 Advanced Web Development Frameworks · Set B

## Local setup

Use Node.js 22.12+ or 24 LTS. Run the frontend and backend in separate terminals from the repository root.

### Backend

```powershell
Copy-Item .env.example backend/.env
Set-Location backend
npm install
npm start
```

The health endpoint is available at `http://localhost:5000/api/v1/health`. You can also run `node server.js` from `backend/`.

### Frontend

```powershell
Set-Location frontend
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` from `frontend/` to create a production build.

### MongoDB

Set `MONGO_URI` in `backend/.env` to your MongoDB connection string and replace the example `JWT_SECRET` with a local secret. The Phase 1 health endpoint runs without MongoDB.
