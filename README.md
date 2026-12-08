# SwiftParcel — Courier Booking & Tracking System

ITUE301: Advanced Web Development Frameworks · Practical Examination (Set A)  
Roll Number: `24DCE095` · Batch: `A`

## Project Structure
- `/backend` — Express.js + Mongoose REST API (`/api/v1`)
- `/frontend` — React (Vite) single-page application

## Setup & Run Instructions

### 1. MongoDB Setup
Ensure local MongoDB is running at `mongodb://127.0.0.1:27017/swiftparcel` (or set `MONGO_URI` in `backend/.env`).

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm start        # or: node server.js
```

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---
*Measurement tables and architectural analysis will be updated as Tasks 2, 3, and 5 are completed.*
