# SwiftParcel — Courier Booking & Tracking System

ITUE301: Advanced Web Development Frameworks · Practical Examination (Set A)  
Roll Number: `24DCE095` · Batch: `A`

## Project Structure
- `/backend` — Express.js + Mongoose REST API (`/api/v1`), `node-cache`, and `EventEmitter` background notifications
- `/frontend` — React (Vite) single-page application with React Router and lazy-loaded `AgentPanel`

## Setup & Run Instructions

### 1. MongoDB Setup
Ensure MongoDB is running locally at `mongodb://127.0.0.1:27017/swiftparcel` (or update `MONGO_URI` in `backend/.env`).
Collection names used: `Customer`, `Hub`, and `Parcel`.

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm start        # or: node server.js
```

Seeded test accounts:
- **Customer:** `customer@swiftparcel.com` / `Customer@123`
- **Agent:** `agent@swiftparcel.com` / `Agent@123`

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## Task 2: Bundle Size Comparison (Before vs. After Lazy Loading)

| Build Variant | Main JS Bundle (`index-*.js`) | Gzipped Size | Separate `AgentPanel` Chunk |
| --- | --- | --- | --- |
| Before `React.lazy` (static import) | `274.06 kB` | `86.72 kB` | None |
| After `React.lazy` + `Suspense` | `274.73 kB` | `87.03 kB` | `0.77 kB` (`gzip: 0.47 kB`) |

`AgentPanel` is split into its own chunk (`dist/assets/AgentPanel-*.js`) and only fetched over the network when an authenticated `agent` navigates to `/agent`.

---

## Task 3: Richardson Maturity Model Level

**Level Reached: Level 2 (HTTP Verbs + Status Codes over Resource URIs)**  
SwiftParcel models domain nouns as distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return JSON resource payloads without hypermedia (`HATEOAS`) action links.

---

## Task 5: Caching Response-Time Evidence (`GET /api/v1/hubs`)

Measured against local MongoDB (`node-cache`, 60s TTL):

| Request # | Cache MISS Time (ms) | Cache HIT Time (ms) |
| --- | --- | --- |
| 1 | `11.90` | `1.41` |
| 2 | `18.86` | `18.39` |
| 3 | `16.15` | `8.73` |
| **Average** | **15.64 ms** | **9.51 ms** |

*(Server-side processing logged by `requestLogger` also dropped from an average of **4.64 ms** on MISS to **0.65 ms** on HIT.)*

Cache HIT responses are significantly faster because `GET /api/v1/hubs` serves the hub list directly from in-memory `node-cache` instead of executing a network round-trip and query against MongoDB.

---

## Task 5: Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 backend instances behind a load balancer breaks **stateless service design** when using in-process `node-cache` and a local `EventEmitter`. Each instance maintains its own isolated memory cache, so invalidating `'hubs:all'` on Instance 1 (`PATCH /hubs/:id`) leaves stale hub data in Instances 2 and 3 until their 60s TTL expires; similarly, `EventEmitter` only fires inside the process that handled `POST /parcels`, risking lost notifications if that instance crashes or restarts before the 2-second task finishes. To keep the API horizontally scalable and stateless, replace `node-cache` with a shared external **Redis** cache (with centralized invalidation) and replace the in-process `EventEmitter` with a durable message broker/queue such as **Redis Pub/Sub / BullMQ / RabbitMQ** processed by decoupled worker processes.
