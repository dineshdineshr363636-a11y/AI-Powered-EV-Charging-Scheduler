# ⚡ AI-Powered EV Charging Scheduler (VoltSync AI)

An enterprise-grade, modern full-stack web application designed for intelligent Electric Vehicle (EV) charging station discovery, real-time slot reservation, predictive queue minimization, and smart grid demand balancing.

---

## 🚀 Key Highlights & Architectural Overview

Traditional EV charging apps only offer static location listings or basic CRUD booking where users still face long waiting queues upon arrival. **VoltSync AI** integrates a dedicated **Machine Learning microservice** trained on diurnal urban traffic patterns and queuing dynamics to proactively forecast waiting times, classify congestion levels, and recommend optimal charging slots.

```
┌─────────────────────────────────────────────────────────────┐
│                 React + Vite + Tailwind CSS                 │
│              (Interactive Maps, Recharts, Lucide)           │
└──────────────────────────┬──────────────────────────────────┘
                           │  REST API & WebSockets (Socket.io)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                 Node.js + Express.js Backend                │
│    (Atomic Slot Locking, JWT Auth, Razorpay, Nodemailer)    │
└──────────────┬───────────────────────────────┬──────────────┘
               │ Mongoose ODM                  │ HTTP JSON Proxy
               ▼                               ▼
┌─────────────────────────────┐ ┌─────────────────────────────┐
│       MongoDB Database      │ │ Python FastAPI AI Service   │
│  (Users, Stations, Slots,   │ │ (Gradient Boosting & RF,    │
│   Bookings, Payments, etc.) │ │  Wait-Time & Congestion ML) │
└─────────────────────────────┘ └─────────────────────────────┘
```

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React, Recharts, Framer Motion, TanStack Query, Leaflet / OpenStreetMap & Google Maps API support.
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), Socket.io, JWT Authentication, bcryptjs, Express-Validator, Helmet, CORS, Morgan, Nodemailer, Razorpay.
- **AI/ML Service**: Python 3.10+, FastAPI, Uvicorn, Scikit-Learn, Pandas, NumPy, Joblib, Pydantic.
- **Payment & Maps**: Razorpay Gateway (Production keys + Instant 1-Click Sandbox Evaluation Simulator), Leaflet interactive map with custom EV pins.

---

## 🧠 Machine Learning & Recommendation Algorithm

### 1. Trained ML Models (`ai-service/models/`)
- **Waiting Time Regressor (`wait_time_model.joblib`)**:
  - Algorithm: **GradientBoostingRegressor** (Compared against RandomForestRegressor).
  - Validation Performance: **MAE 2.23 minutes, R² Score: 0.9681**.
- **Occupancy Regressor (`occupancy_model.joblib`)**:
  - Algorithm: **RandomForestRegressor**.
  - Estimates the exact occupied port count across diurnal rush-hour peaks.
- **Congestion Classifier (`congestion_model.joblib`)**:
  - Algorithm: **GradientBoostingClassifier**.
  - Multi-class accuracy: **99.58%** (`LOW`, `MEDIUM`, `HIGH`).

### 2. Multi-Objective Recommendation Score Formula
When ranking stations and slots for a driver, the AI computes a composite score ($0 \le \text{Score} \le 100$):
$$\text{Score} = 30 \cdot \text{Availability} + 25 \cdot (1 - \text{NormWait}) + 20 \cdot (1 - \text{NormDistance}) + 15 \cdot (1 - \text{NormCost}) + 10 \cdot \text{CongestionScore}$$

---

## 🔑 Quick Demo Credentials (Built-in 1-Click Shortcuts)

The Login page includes 1-click **Quick Demo Login** buttons for reviewers:

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Demo Admin** | `admin@evscheduler.com` | `Admin@123` | Control Panel, Analytics, Station & Port CRUD |
| **Demo Driver** | `user1@evscheduler.com` | `User@123` | Slot Booking, QR Pass, Vehicle Profile, AI Recommendations |

---

## 📦 Step-by-Step Installation & Setup

### Prerequisites
- Node.js (v18 or v20+)
- Python (v3.10+)
- MongoDB (Running locally on `mongodb://localhost:27017` or MongoDB Atlas URI)

---

### Step 1: AI Microservice Setup & Training

Open a terminal in `ai-service/`:
```bash
cd ai-service

# Install Python ML dependencies
pip install -r requirements.txt

# Run dataset generation, training pipeline, and unit tests
python test_ai.py

# Start the FastAPI AI Microservice on Port 8000
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
*The AI service will be active at `http://localhost:8000` with Swagger docs at `http://localhost:8000/docs`.*

---

### Step 2: Backend Setup & Seeding

Open a second terminal in `backend/`:
```bash
cd backend

# Install npm dependencies
npm install

# Run automated backend test suite
npm test

# Seed the database with 20 users, 1 admin, 10 Indian EV stations, and real-time slots
npm run seed

# Start the Express & Socket.io server
npm start
```
*The backend API will run on `http://localhost:5000/api` with WebSocket server at `ws://localhost:5000`.*

---

### Step 3: Frontend Setup

Open a third terminal in `frontend/`:
```bash
cd frontend

# Install dependencies (already compiled and verified)
npm install

# Start the modern Vite React dev server
npm run dev
```
*The frontend web app will open at `http://localhost:3000`.*

---

## 🧪 Testing the Complete Booking & AI Flow

1. **Open Frontend**: Navigate to `http://localhost:3000` in your browser.
2. **1-Click Login**: Click **"Sign In"** -> click **"Demo Driver"** (logs in as `user1@evscheduler.com`).
3. **AI Recommendations**:
   - Go to **"AI Recommendations"** from the top navbar.
   - Adjust the **Battery SoC** slider (e.g. 20%) and select **Preferred Time: 18:00 (Peak Evening Rush)**.
   - Click **"Run AI Optimizer"** to view the ranked station list, wait times, and match scores.
4. **Reserve a Charging Slot**:
   - Click **"Find Stations"** -> select **"Tata Power EZ Charge - Indiranagar"**.
   - Click **"Reserve Slot"** -> choose **Port 1 (CCS2 60kW)** and select a time slot.
   - Click **"Confirm & Reserve Slot"**.
   - Notice the **10-minute hold** starts and Socket.io broadcasts the locked slot to all connected users!
5. **Simulate Payment**:
   - Click **"Instant Demo Payment (1-Click Approval)"** in the checkout modal.
   - Backend verifies the transaction signature, confirms the booking, and generates your digital **QR Boarding Pass**.
6. **Admin Panel Evaluation**:
   - Log out, or open an Incognito window, and log in with **"Demo Admin"**.
   - Access the **Admin Panel** (`/admin`) to inspect real-time station utilization, peak hour heatmaps, revenue graphs, and ML model diagnostic scores!

---

## 📡 API Reference Overview

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user & EV specs | Public |
| `POST` | `/api/auth/login` | Login and obtain JWT token | Public |
| `GET` | `/api/stations` | List stations with search & filters | Public |
| `GET` | `/api/stations/nearby` | Haversine distance & travel times | Public |
| `GET` | `/api/stations/:id/slots`| Query live slots with TTL release | Public |
| `POST` | `/api/bookings` | Atomic slot lock & reservation | Bearer JWT |
| `POST` | `/api/payments/verify` | Verify Razorpay HMAC signature | Bearer JWT |
| `PUT` | `/api/bookings/:id/cancel`| Cancel booking & release slot | Bearer JWT |
| `GET` | `/api/ai/recommendations`| Multi-factor AI ranked stations | Public |
| `GET` | `/api/ai/forecast/:id` | 24-hr demand & queue curve | Public |
| `GET` | `/api/admin/dashboard` | Administrative KPIs & revenue | Admin JWT |
| `GET` | `/api/admin/analytics` | Recharts aggregated chart data | Admin JWT |

*A complete exportable Postman collection is included in [`postman_collection.json`](./postman_collection.json).*

---

## 📄 License & Academic Integrity
Developed as a Major Final-Year Project demonstration for Computer Science and Engineering. Released under the MIT License.
