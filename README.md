# CattleFeed AI — Smart Cattle Feed & Silage Quality Assessment System

An intelligent, 100% software-based web application for preliminary cattle feed and silage quality assessment, visible foreign material detection, precision ICAR (2013) nutritional requirement modeling, and least-cost ration balancing.

> **Zero IoT / Sensor Hardware Required**: The entire application operates through software algorithms, computer vision, and rule-based agricultural models accessible via standard web browsers on smartphones, tablets, or computers.

---

## 🌾 Key System Capabilities

1. **Computer Vision Feed & Silage Assessment**:
   - Classifies dry fodder, green forage, and silage into 5 quality tiers: *Good*, *Acceptable*, *Poor*, *Potentially Spoiled*, *Inconclusive*.
   - Generates **Grad-CAM visual heatmaps** highlighting exact image regions responsible for model predictions.
   - Computes physical color distributions (HSV) and surface texture variance (Laplacian sharpness).

2. **Silage Fermentation & Sensory Scoring**:
   - Evaluates corn, sorghum, or grass silage using visual inspection combined with optional pH (3.8–4.2 target) and fermentation odor profiles.

3. **Adulteration & Foreign Material Screening**:
   - Detects physical macro-contaminants including sand, stone fragments, and plastic twine with candidate bounding boxes and risk ratings.

4. **11-Parameter Nutritional Profiling**:
   - Tracks Dry Matter, Crude Protein, Crude Fibre, NDF, ADF, Moisture, TDN, ME, Fat, Ash, Calcium, and Phosphorus with transparent data source badges (*ICAR Benchmark*, *User Entered*, *Supplier Certificate*, *Laboratory Tested*).

5. **Precision Herd Management & ICAR Requirements**:
   - Models daily nutritional requirements for Dairy Cows (Crossbred/Indigenous) and Buffaloes using validated **ICAR (2013)** and **NRC (2001)** equations based on body weight, daily milk yield, fat %, and pregnancy month.

6. **Smart Least-Cost Ration Planner**:
   - Implements **SciPy Linear Programming (HiGHS Simplex Solver)** to calculate the lowest cost balanced daily diet meeting DMI, CP, TDN, Ca, and P requirements while safeguarding rumen health (minimum 60% roughage rule).

7. **Feed Inventory & Software Storage Risk Model**:
   - Batch ledger tracking purchase quantities, remaining stock, and expiration dates.
   - Multi-factor software model evaluating facility type, temperature, humidity, ventilation, and seal integrity.

8. **Multilingual AI Dairy Chatbot**:
   - Context-aware RAG assistant answering cattle feeding questions in **English**, **हिन्दी (Hindi)**, and **ਪੰਜਾਬੀ (Punjabi)**.

9. **Downloadable Branded PDF Reports**:
   - Generates printable diagnostic reports with embedded original and Grad-CAM photos, batch info, and regulatory testing notices.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React, Recharts, Axios, jsPDF, html2canvas.
- **Backend API Gateway**: Node.js, Express.js, MongoDB, Mongoose ODM, JWT, bcryptjs, Multer.
- **AI/ML Microservice**: Python 3.12, FastAPI, Uvicorn, PyTorch, Torchvision (MobileNetV3), OpenCV, SciPy, NumPy, Scikit-learn.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18+ LTS
- **Python**: 3.10+
- **MongoDB**: Running locally on port 27017 or a MongoDB Atlas connection URI.

### 2. Environment Setup
The backend `.env` is pre-configured in `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai_cattle_db
JWT_SECRET=cattle_feed_ai_jwt_secure_super_key_2026_production
ML_SERVICE_URL=http://localhost:8000
```

### 3. Launching the Services

#### A. Start the Python AI/ML Microservice (Port 8000)
```powershell
cd ml_service
.\venv\Scripts\uvicorn main:app --port 8000 --host 0.0.0.0
```

#### B. Start the Node.js Express Backend (Port 5000)
```powershell
cd server
node server.js
```

#### C. Start the Vite React Frontend (Port 5173)
```powershell
cd client
npm run dev
```

Visit the application at: **`http://localhost:5173`**

---

## 🐮 Demo Farmer Credentials
For rapid demonstration, click the **"Pre-fill Demo Credentials"** button on the login screen:
- **Email**: `farmer.sharma@example.com`
- **Password**: `FarmerPass@2026`

Pre-seeded with:
- 5 Registered Cattle (Kamdhenu, Lakshmi, Gauri, Radha, Nandini)
- 4 Active Feed Batches (Silage, Straw, Dairy Pellets, Mustard Cake)
- Pre-computed historical quality assessments and storage evaluations.

---

## 🔬 Scientific Transparency Notice

> **Mandatory Scientific Notice**: AI-generated visual assessments are preliminary screening tools and do not replace certified wet-chemistry or NIR laboratory testing for definitive nutritional composition, mycotoxin (aflatoxin) quantification, chemical adulteration, or feed safety certification.
