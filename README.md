# MediSlot — Clinic Appointment Booking System (Set B)

**Course:** ITUE301 — Advanced Web Development Frameworks (Open-Book Practical Examination)  
**Student:** Priyanshi Dalwadi (`24DCS011`) · Batch A  
**Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) · `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`

---

## Project Overview

MediSlot replaces manual phone-register clinic scheduling with a full-stack appointment booking and tracking platform:
- **Patients** can register, log in, browse doctors and fees, book in-person or video consultations (20% discount for video visits), view/filter appointments client-side, and cancel booked slots.
- **Doctors** have a lazy-loaded Doctor Panel to manage availability (invalidating the server cache) and move visits strictly forward through `booked → checked-in → in-consultation → completed`.
- **Scalability & Performance:** Doctor reads are served through `node-cache` (60s TTL) with `X-Cache` headers, and SMS booking reminders execute asynchronously via a custom Node.js `EventEmitter` so `POST /api/v1/appointments` responds without waiting.

---

## Folder Structure

```text
itue301-exam-24dcs011-A-SetB/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── seed.js
│   ├── config/db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateAppointment.js
│   │   ├── notFound.js
│   │   └── errorHandler.js
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── utils/
│   │   ├── cache.js
│   │   └── constants.js
│   └── routes/
│       ├── authRoutes.js
│       ├── doctorRoutes.js
│       └── appointmentRoutes.js
└── frontend/
    ├── .env.example
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── api/config.js
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── BookAppointmentPage.jsx
            ├── MyAppointmentsPage.jsx
            └── DoctorPanel.jsx
```

---

## MongoDB Setup & Seeding

1. Ensure MongoDB is installed and running locally on `mongodb://127.0.0.1:27017` (or set a MongoDB Atlas URI in `backend/.env`).
2. Copy `backend/.env.example` to `backend/.env` and configure:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_strong_jwt_secret
   ```
3. Seed the database with 4 doctors (including 1 unavailable doctor) plus demo doctor and patient accounts:
   ```bash
   cd backend
   npm install
   node seed.js
   ```
   - **Seeded Doctor Account:** `doctor@medislot.com` / `Doctor@123` (`role: 'doctor'`)
   - **Seeded Patient Account:** `priyanshi@medislot.com` / `Patient@123` (`role: 'patient'`)

---

## Running the Application

### Backend (Express + MongoDB)
```bash
cd backend
npm install
npm start
# or
node server.js
```
The API listens on `http://localhost:5000` (base path `/api/v1/`).

### Frontend (React + Vite)
1. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
2. Install dependencies and start the development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The React app runs at `http://localhost:5173`. To produce the production bundle:
   ```bash
   npm run build
   ```

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hash; always sets `role: 'patient'`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password and issue 1h JWT `{ id, role }` |
| `GET` | `/api/v1/doctors` | Public | List doctors with fees (`node-cache`, 60s TTL, `X-Cache` header) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate `doctors:all` cache key |
| `POST` | `/api/v1/appointments` | Patient | Validate body, prevent slot clashes (`409`), compute fee, emit reminder event |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments (newest first, doctor populated) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own `booked` appointment (`403` non-owner, `400` non-booked) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Move status strictly forward (`booked → checked-in → in-consultation → completed`) |

---

## Task 2: Lazy Loading Bundle-Size Measurement

`DoctorPanel` was first imported eagerly and built via `npm run build`, then converted to `React.lazy(() => import('./pages/DoctorPanel'))` wrapped in `<Suspense fallback="Loading doctor tools…">`:

| Build Variant | Main JS Bundle File | Main JS Bundle Size | Gzipped Size | Separate `DoctorPanel` Chunk |
| :--- | :--- | :---: | :---: | :---: |
| **Before Lazy Loading** | `dist/assets/index-BpSbULqh.js` | `188.04 kB` | `60.36 kB` | None (bundled in main JS) |
| **After Lazy Loading** | `dist/assets/index-oHI6Q37I.js` | `186.16 kB` | `60.11 kB` | `DoctorPanel-DkVOK1tH.js` (`3.32 kB` / `1.47 kB` gzip) |

Moving `DoctorPanel` to a lazy-loaded route reduced the initial main JS bundle by `1.88 kB` and deferred loading the doctor-only code until an authenticated doctor visits `/doctor`.

---

## Task 3: Richardson Maturity Model Level

**Level Reached: Level 2 (HTTP Verbs & Status Codes)**  
The MediSlot API models distinct domain resources with clean URI paths (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) and pairs them with proper HTTP verbs (`GET`, `POST`, `PATCH`) and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not embed HATEOAS hypermedia control links (`_links`) to drive client state transitions dynamically.

---

## Task 5(b): In-Memory Cache Response-Time Evidence (`GET /api/v1/doctors`)

Measured across 3 cache `MISS` requests (initial cold read + 2 reads immediately after doctor availability cache invalidation) and 3 subsequent cache `HIT` requests:

| Request # | `X-Cache: MISS` Response Time (ms) | `X-Cache: HIT` Response Time (ms) |
| :---: | :---: | :---: |
| 1 | `74.82 ms` | `1.45 ms` |
| 2 | `3.37 ms` | `0.83 ms` |
| 3 | `2.61 ms` | `0.94 ms` |
| **Average** | **`26.93 ms`** | **`1.07 ms`** |

**Interpretation:** Serving `GET /api/v1/doctors` from in-memory `node-cache` cuts average response latency by roughly 96% (`26.93 ms` → `1.07 ms`) by eliminating MongoDB query execution, network round-trips, and document serialization during peak morning traffic.

---

## Task 5(d): Horizontal Scaling Analysis (3 Instances Behind a Load Balancer)

Running 3 Express instances behind a load balancer breaks all three in-process assumptions because each instance maintains isolated memory rather than a stateless architecture:
1. **`node-cache`:** Each instance holds a separate local cache, so invalidating `doctors:all` on Instance A via `PATCH /api/v1/doctors/:id` leaves stale availability data cached on Instances B and C; replace it with a shared external cache such as **Redis** so all stateless instances read and invalidate one central cache.
2. **In-process `EventEmitter`:** Background reminder jobs live only in the originating instance's RAM and are lost if that instance crashes or restarts before the 2-second task completes, while adding unpredictable memory/CPU load to API pods; replace it with a durable distributed message queue (**BullMQ on Redis**, **RabbitMQ**, or **Kafka**) processed by dedicated worker services.
3. **Concurrent slot-clash check (`findOne` + `create`):** Two patients booking the same doctor/date/slot simultaneously on different instances can both read "no clash" before either writes, causing double bookings; enforce atomicity in MongoDB with a **partial unique compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` (or a distributed Redis lock / MongoDB transaction) so the database guarantees at-most-one active booking regardless of how many stateless API instances run.
