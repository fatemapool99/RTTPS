# Railway Time Tracking and Prediction System (RTTPS)

A full-stack web application designed to help passengers **search for trains, view their route and live running status, and check estimated arrival times** along major Indian Railways corridors.

Developed as a software engineering capstone project demonstrating clean full-stack architecture, real-time tracking, reliable database fallback, and estimated arrival predictions.

---

## 1. Core Features

- **Train Search & Lookup:** Quickly find any train by 5-digit train number (e.g., `12951`), train name, or origin and destination station codes (e.g., `NDLS`, `MMCT`).
- **Interactive Live Map:** Follow train progress in real time along its route on an interactive OpenStreetMap. Markers display current positions, intermediate stations, and route distance without requiring external API keys.
- **Station Schedules & Timetables:** Check scheduled arrival and departure times, halt durations, and assigned platform numbers at every station stop.
- **Estimated Arrival & Delays:** View arrival forecasts calculated dynamically from current train speed and remaining distance.
- **Recent Train Alerts:** Stay informed with notifications on delays, platform changes, and route advisories.
- **Administrator Dashboard:** A dedicated management portal for railway administrators to oversee active trains, update timetables, reassign platforms, and log official timing updates.

---

## 2. Technology Stack & Key Setup

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6 | Fast, responsive passenger and admin web interface |
| **Map Rendering** | Leaflet, React-Leaflet, OpenStreetMap | Interactive route map using public tiles (no API keys required) |
| **Backend** | Node.js, Express.js, Socket.IO | REST APIs and real-time movement updates |
| **Database** | MongoDB + Persistent JSON Fallback | Automatic fallback to `backend/src/data/store.json` if MongoDB is not running |
| **Arrival Estimates** | Python FastAPI, Scikit-learn | Fast microservice calculating estimated arrival times |

> [!NOTE]
> **No API Key Required for Maps:**
> The live map uses public OpenStreetMap tiles (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`). You do not need to register for CARTO, Mapbox, or Google Maps API keys.
>
> **Zero-Configuration Database:**
> The backend connects to MongoDB if available, but automatically uses an atomic local JSON database (`backend/src/data/store.json`) when MongoDB is offline. You can run the entire app immediately without setting up a database server.

---

## 3. Quick Start Guide

To run the full application, open **three terminal windows**:

### Terminal 1: Arrival Prediction Microservice (Python FastAPI)
```bash
cd ml-service
# Install dependencies
pip install -r requirements.txt

# Start prediction service on port 8000
uvicorn src.main:app --host 127.0.0.1 --port 8000
```
*Swagger API Docs: `http://127.0.0.1:8000/docs`*

### Terminal 2: Core Backend Service (Node.js & Express)
```bash
cd backend
# Install dependencies
npm install

# Start server on port 5000
node src/server.js
```
*API Health check: `http://localhost:5000/`*

### Terminal 3: Web Frontend (React + Vite)
```bash
cd frontend
# Install dependencies
npm install

# Start Vite dev server on port 3000
npm run dev
```
*Open application: `http://localhost:3000`*

---

## 4. Default Demo Accounts

The login page features 1-click login buttons for **local demo/testing only**. These credentials are public and must never be used in a deployed or production environment:

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Passenger** | `passenger@rttps.com` | `Passenger@123` | Search trains, view routes, live map tracking, arrival estimates |
| **Administrator** | `admin@rttps.com` | `Admin@123` | Operations dashboard, train management, platform assignments |

---

## 5. Technical Documentation

Detailed architectural and engineering documentation is maintained in the `docs/` folder:
- [System Architecture & Sequence Flows](docs/architecture.md)
- [Database Schema & Data Models](docs/database-schema.md)
- [REST API & Socket.IO Reference](docs/api-documentation.md)

---

## 6. Simulation Notice

- Train coordinates, speeds, and arrival estimates are simulated along actual Indian Railways routes for educational purposes.
- This application does not connect to internal Indian Railways CRIS or NTES hardware GPS systems.
- Delay predictions are dynamic estimates and are not official Indian Railways announcements.
