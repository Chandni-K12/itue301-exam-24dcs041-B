# MediSlot Clinic Appointment Booking System

ITUE301 Advanced Web Development Frameworks · Set B

## Local setup

Use Node.js 22.12+ or 24 LTS. Run the frontend and backend in separate terminals from the repository root.

### Backend

```powershell
if (-not (Test-Path backend/.env)) { Copy-Item .env.example backend/.env }
Set-Location backend
npm.cmd install
npm.cmd start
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

Start MongoDB, then set `MONGO_URI` in `backend/.env` to your connection string. The example points to a local MongoDB instance and the `medislot` database. Replace the example `JWT_SECRET` with a random secret before starting the API. You can generate a value with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`.

### API checks in Postman

Use `http://localhost:5000/api/v1` as the base URL. Send JSON for requests with a body. After login, use the token from `data.token` as a Bearer token on protected requests.

| Method and path | Access | Body fields or behavior |
| --- | --- | --- |
| `POST /auth/register` | Public | `name`, `email`, `password`, optional 10-digit `phone`. Registers a patient. |
| `POST /auth/login` | Public | `email`, `password`. Returns a JWT valid for one hour. |
| `GET /doctors` | Public | Lists doctors and availability. |
| `PATCH /doctors/:id` | Doctor | Toggles availability. Send an empty body. |
| `POST /appointments` | Patient | `doctorId`, `date` as `YYYY-MM-DD`, `timeSlot`, `visitType`. |
| `GET /appointments/my` | Patient | Lists appointments for the token's user. |
| `PATCH /appointments/:id/cancel` | Appointment owner | Cancels a booked appointment. Send an empty body. |
| `PATCH /appointments/:id/status` | Doctor | `status` must be the next step in the visit. |

For booking checks, add a doctor to the `Doctor` collection in your local database. For doctor-only checks, register a separate user, set their `role` to `doctor` in the `User` collection, and log in with that user to get a new token. Use the doctor and appointment `_id` values in request paths.

### Richardson Maturity Model

The API reaches **Level 2** through resource-based URLs, HTTP methods, and meaningful HTTP status codes.

Clients use the documented URLs to discover available actions.
