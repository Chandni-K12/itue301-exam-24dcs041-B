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

Start the MongoDB service and set `MONGO_URI` in `backend/.env`. For local development use `mongodb://127.0.0.1:27017/medislot`. Replace the example `JWT_SECRET` with a random secret before starting the API. You can generate a value with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`.

In MongoDB Compass, add a connection for `mongodb://127.0.0.1:27017`. From the `backend/` folder, run `npm.cmd run seed:doctors`, then refresh Compass to see `medislot → Doctor` with the three sample doctors. Dr. Neha Patel starts unavailable. Running the seed again keeps existing doctor settings. Start the API to create the `User` and `Appointment` collections and their indexes.

MongoDB enforces one occupied appointment per doctor, UTC date and time slot. Cancelling an appointment releases the slot while preserving the appointment record. The second compound index supports each patient's date-sorted appointment history.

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

For doctor-only checks, register a separate user, set their `role` to `doctor` in the `User` collection in Compass, and log in with that user to get a new token. Use the doctor and appointment `_id` values in request paths.

### Booking evidence

1. Register and log in as a patient. From `GET /doctors`, copy the `_id` of an available doctor. In Postman, set `doctorId` to that ID and `appointmentDate` to a date such as tomorrow, using `YYYY-MM-DD`.
2. Send `POST /appointments` with the patient Bearer token and the JSON below. Capture the HTTP 201 response. Send the same request again and capture the HTTP 409 response for the occupied slot.
3. To capture a mapped database error, send the registration request again with the same email. The duplicate-key error returns HTTP 409 with an account-already-exists message.
4. In Compass, open `medislot → Appointment → Documents` and capture the saved appointment. Match its `appointmentNo` to the HTTP 201 response.

```json
{
  "doctorId": "{{doctorId}}",
  "date": "{{appointmentDate}}",
  "timeSlot": "09:00",
  "visitType": "video"
}
```

### Richardson Maturity Model

The API reaches **Level 2** through resource-based URLs, HTTP methods, and meaningful HTTP status codes.

Clients use the documented URLs to discover available actions.
