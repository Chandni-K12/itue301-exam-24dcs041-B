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
npm.cmd install
npm.cmd run dev
```

Keep the backend running and open the local URL printed by Vite. Select **Create an account** to register as a patient, then sign in. Doctor accounts use the same sign-in form after their role is set in MongoDB.

The frontend reads its API base URL from `VITE_API_URL`, which defaults to `/api/v1`. Vite forwards that path to `http://127.0.0.1:5000` in development and preview. To change the local backend port or host, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_PROXY_TARGET` to the backend origin. When serving `dist/` with another server, configure that server to forward `/api/v1` to Express and serve `index.html` for React routes.

### MongoDB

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

### Doctor Panel bundle measurement

Both Phase 5 measurements used `npm.cmd run build` with the same API-connected frontend. The second build splits the doctor route with `React.lazy` and `Suspense`.

| Build | Main JavaScript | Main gzip | Doctor Panel chunk |
| --- | ---: | ---: | ---: |
| Before lazy loading | 240.59 kB | 76.58 kB | Included in main |
| After lazy loading | 241.50 kB | 76.96 kB | 0.47 kB (0.28 kB gzip) |

The main bundle grew by 0.91 kB in this build. The separate Doctor Panel chunk downloaded when a doctor signed in and opened `/doctor`.

To repeat the network check, run `npm.cmd run build` and `npm.cmd run preview` in `frontend/` with the API running. Open the preview URL and select **Network → 3G** in Chrome DevTools. This is the Slow 3G preset in the version used for the screenshots. Reload on the sign-in page and check the request list, then sign in as a doctor and look for the `DoctorPanel-*.js` request.

- [Captured production build output](evidence/phase-5/production-build.png)
- [Network before opening the doctor route](evidence/phase-5/network-before-doctor.png)
- [Network after opening the doctor route](evidence/phase-5/network-after-doctor.png)
- [Appointment cards with both filters](evidence/phase-5/my-appointments.png)

### Doctor list cache measurements

`GET /api/v1/doctors` uses a 60-second `node-cache` entry. The `X-Cache` response header reports `MISS` for a MongoDB read and `HIT` for a cache read. Changing availability through `PATCH /api/v1/doctors/:id` invalidates the entry before responding.

The timings below came from a Postman collection run with Newman against the local API and MongoDB. The first MISS followed API startup. A successful availability toggle preceded each of the other two MISS requests. Each HIT came from the immediate repeat request.

| Run | MISS (ms) | HIT (ms) |
| --- | ---: | ---: |
| 1 | 50 | 10 |
| 2 | 11 | 6 |
| 3 | 9 | 13 |
| **Average** | **23.33** | **9.67** |

The cache HIT average was 13.67 ms lower because HIT requests bypassed the database query in this local run.

### Background reminder

Booking emits `appointment-booked` after MongoDB saves the record. A listener simulates an SMS reminder with a two-second asynchronous delay. In the measured run, Express logged HTTP 201 in 62.55 ms, and the reminder completed 2.013 seconds after it started.

- [Measured MISS and HIT response headers](evidence/phase-6/cache-headers.png)
- [Request and reminder logs](evidence/phase-6/reminder-log.png)
- [Updated My Appointments screen](evidence/phase-6/my-appointments.png)

### Scaling to three API instances

- Each instance has a separate in-memory doctor cache, so an availability change can leave two copies stale. Use a shared Redis cache and invalidate its doctor-list key on updates.
- The in-process reminder event is confined to one instance and pending work can disappear on restart. Use a durable job queue with retries and deduplicate reminders by appointment number.
- Two instances can both pass the read-before-write slot check. The shared MongoDB partial unique index admits one booking and Express returns 409 for the competing write.
- Keep the API instances stateless by sharing the database, cache, and queue across all instances.
