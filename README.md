# Cloud-enabled Attendance System (QR-based) — Firebase (Serverless)

A minimal, production-ready starter for a QR-based attendance system using **Firebase Cloud Functions + Firestore + Hosting** and a lightweight **HTML/JS** frontend.

## Features
- Register students (ID, name, email; add more fields as needed)
- Generate a simple **QR payload** (`studentId`) that can be encoded with any QR generator
- **Check-in API** (`POST /checkin`) via QR scan or manual ID entry
- **Daily report API** with counts and list of check-ins
- Admin **Dashboard** (frontend) to view students and daily reports
- Serverless, CORS-enabled; Firestore security rules included (basic dev setup)

## Architecture
- Cloud Functions (HTTP) — Node.js 18 — Express app exported as one function
- Firestore collections:
  - `students/{studentId}`: { name, email, createdAt }
  - `checkins/{autoId}`: { studentId, ts (serverTimestamp), date (YYYY-MM-DD) }
- Frontend: static HTML + JS (fetch APIs), host on Firebase Hosting or any static host

## Quick Start
1. Install Firebase CLI and init project:
   ```bash
   npm i -g firebase-tools
   firebase login
   firebase projects:list   # pick or create a project
   ```
2. In this repo's root:
   ```bash
   cd functions
   npm i
   cd ..
   firebase init firestore functions hosting
   # Select: Use an existing project, JavaScript, ESLint optional, Node 18
   # Overwrite when asked: choose 'No' to keep provided files; or merge manually.
   ```
3. Set local emulators (optional):
   ```bash
   firebase emulators:start
   ```
4. Deploy:
   ```bash
   firebase deploy --only functions,hosting,firestore
   ```

## Endpoints (base: /api)
- `POST /api/registerStudent` — body: `{ "studentId": "23IT001", "name":"Alice", "email":"a@x.com" }`
- `POST /api/checkin` — body: `{ "studentId": "23IT001" }`
- `GET  /api/students` — list all students
- `GET  /api/report/daily?date=YYYY-MM-DD` — daily check-ins

> Note: Functions are under a single exported `app` with base path `/api` when deployed as `exports.api = functions.https.onRequest(app)`.

## Frontend
- `frontend/index.html` — simple landing and QR tips
- `frontend/dashboard.html` — admin dashboard (students + daily report)
- `frontend/checkin.html` — student-facing quick check-in page

To host:
```bash
firebase deploy --only hosting
```
During hosting setup, choose `frontend` as your public folder.

## Firestore Rules (dev)
Provided in `firestore.rules`. For production, tighten with Firebase Auth-based roles.

## Notes
- For QR generation, use any online generator or a client lib; the payload is just the `studentId` string.
- You can extend the schema to add classes/sections, geofencing, or RFID integrations.
- Consider adding Firebase Auth + custom claims for admin dashboard protection.
