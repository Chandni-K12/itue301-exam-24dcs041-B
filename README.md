# MediSlot Clinic Appointment Booking System

ITUE301 Advanced Web Development Frameworks · Set B

## Local setup

Use Node.js 22.12 or newer and start your local MongoDB service. Run the backend and frontend in separate terminals from the repository root.

### MongoDB and environment

```powershell
if (-not (Test-Path backend/.env)) { Copy-Item .env.example backend/.env }
```

In `backend/.env`, set `MONGO_URI=mongodb://127.0.0.1:27017/medislot`, replace `JWT_SECRET` with a local secret, and keep `PORT=5000` for the default frontend proxy. To inspect the database in Compass, connect to `mongodb://127.0.0.1:27017`.

### Backend

```powershell
Set-Location backend
npm.cmd ci
npm.cmd run seed:doctors
npm.cmd start
```

The seed adds three sample doctors, including one unavailable doctor. Check the API at `http://localhost:5000/api/v1/health`. You can also start the API with `node server.js` from `backend/`.

### Frontend

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite. Select **Create an account** to register as a patient. For a doctor login, register a separate user, set their `role` to `doctor` in `medislot → User` in Compass, then sign in again.

The frontend uses `/api/v1` through the Vite proxy. If the backend runs on a different port, copy `frontend/.env.example` to `frontend/.env` and update `VITE_API_PROXY_TARGET`.

## Verification

- **API.** In Postman or Thunder Client, use `http://localhost:5000/api/v1`. Send `email` and `password` to `POST /auth/login`, then use `data.token` as the Bearer token for protected requests. Send `doctorId`, a future `date` in `YYYY-MM-DD` format, `timeSlot`, and `visitType` to `POST /appointments`. The first booking for an open slot returns 201. Repeating it returns 409.
- **Lazy loading.** In `frontend/`, run `npm.cmd run build` and confirm the output contains `DoctorPanel-*.js`. Run `npm.cmd run preview`, open Chrome DevTools **Network**, select **3G**, and sign in as a doctor to see the chunk download at `/doctor`.
- **Cache and reminder.** Send `GET /doctors` twice after starting the API to see `X-Cache: MISS` then `HIT`. When booking, check the backend terminal for the HTTP 201 log before `[REMINDER] done`.

## Exam measurements and analysis

### Richardson Maturity Model

The API reaches **Level 2** through resource-based URLs, HTTP methods, and meaningful HTTP status codes.

Clients use the documented URLs to discover available actions.

### Doctor Panel bundle measurement

The Phase 5 builds measured the same API-connected frontend before and after adding `React.lazy` and `Suspense`.

| Build | Main JavaScript | Main gzip | Doctor Panel chunk |
| --- | ---: | ---: | ---: |
| Before lazy loading | 240.59 kB | 76.58 kB | Included in main |
| After lazy loading | 241.50 kB | 76.96 kB | 0.47 kB (0.28 kB gzip) |

### Doctor list cache measurements

`GET /api/v1/doctors` uses a 60-second cache. A successful availability update clears it. These timings came from a local Postman collection run in Newman.

| Run | MISS (ms) | HIT (ms) |
| --- | ---: | ---: |
| 1 | 50 | 10 |
| 2 | 11 | 6 |
| 3 | 9 | 13 |
| **Average** | **23.33** | **9.67** |

Cache HITs bypassed MongoDB and averaged 13.67 ms less than MISSes in this local run.

### Background reminder

In the measured run, Express logged HTTP 201 in 62.55 ms. The simulated reminder finished 2.013 seconds after it started.

### Scaling to three API instances

- Each instance has a separate in-memory doctor cache, so an availability change can leave two copies stale. Use a shared Redis cache and invalidate its doctor-list key on updates.
- The in-process reminder event is confined to one instance and pending work can disappear on restart. Use a durable job queue with retries and deduplicate reminders by appointment number.
- Two instances can both pass the read-before-write slot check. The shared MongoDB partial unique index admits one booking and Express returns 409 for the competing write.
- Keep the API instances stateless by sharing the database, cache, and queue across all instances.
