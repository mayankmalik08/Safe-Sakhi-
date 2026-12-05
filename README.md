# SafeSakhi – AI-Based Women Safety System

> **"Predict Risk • Detect Distress • Respond Instantly"**
> Next-generation proactive safety platform designed to anticipate risks, identify distress signals through voice and motion, and coordinate instant emergency response.

---

## 🌟 Key Architecture & Features

### 1. Foundational AI Risk Prediction
- **Python Machine Learning Model** (`ai_model/predict_risk.py` & `ai_model/train_risk_model.py`):
  - Ingests environmental signals: time of day, crowd footfall density, street lighting score, historical incident clustering, and safe haven proximity.
  - Outputs calibrated composite risk score (0–100), categorized into **Safe**, **Caution**, and **High Risk**.
  - Exposes `POST /api/predict-risk` endpoint via Express backend.
  - **Ethical Sample Disclosure**: Model predictions are clearly labeled as statistical estimates based on historical sample data, not verified real-time danger guarantees.

### 2. Multi-Sensory Automatic Distress Detection
- **Web Speech API**:
  - Continuous local acoustic monitoring for distress keywords in English & Hindi ("Help", "Bachao", "Save me", "Chodo", "Police", "Madad", "Emergency").
- **Kinetic Anomaly Simulation**:
  - Violent phone shake detection (~34 m/s²).
  - Sudden impact deceleration and fall detection.
  - Route deviation monitoring (>500m off expected corridor).
- **"Are You Safe?" Safeguard**:
  - 15-second cancelable confirmation before automated emergency escalation.

### 3. Emergency SOS Workflow
- 5-second countdown with sound synthesizer siren and abort option.
- Real-time GPS coordinate capture and encryption.
- Multi-channel simulated dispatch to up to 5 prioritized emergency contacts (SMS, WhatsApp, and auto-call).
- Public live-tracking link generation.
- PIN-protected incident resolution.

### 4. Interactive Safety Map & Safe Routing
- Built with OpenStreetMap & Leaflet.
- Visual heat zones (High Risk, Caution, Safe Zones).
- Verified 24/7 safe havens: Police Stations, Pink Women Booths, 24/7 Pharmacies, Hospitals.
- Multi-route evaluator scoring alternatives based on illumination and footfall.
- Automatic link with Safety Check-in arrival timer.

### 5. Onboarding Wizard & Permission Transparency
- 6-step interactive onboarding flow:
  1. Welcome & Language selection (English, Hindi, Bengali, Marathi, Tamil, Telugu).
  2. AI Risk Prediction explanation.
  3. Automatic Distress Detection & SOS walkthrough.
  4. Interactive device permissions (Location, Microphone, Notifications).
  5. Primary emergency contact setup.
  6. Privacy & Data Ethics consent screen.

### 6. Admin Threat Analytics Command Desk
- Real-time KPI counters: Registered citizens, active emergency dispatches, verified reports.
- Threat distribution analytics and 24-hour risk curve.
- Community report moderation queue (verify, resolve, dismiss).
- Live emergency dispatch queue.
- Citizen registry.

---

## 🔑 Demo Credentials

SafeSakhi includes instant 1-click demo access:

| Role | User Name | Email | Password |
|---|---|---|---|
| **Standard User** | Priya Sharma | `priya@safesakhi.org` | `safesakhi2026` |
| **Admin Dispatcher** | Safety Officer | `admin@safesakhi.org` | `safesakhi2026` |

*Note: You can also register any new profile directly or click the instant demo buttons on the login screen.*

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Leaflet Maps, Web Audio API, Web Speech API.
- **Backend**: Node.js, Express, tsx.
- **AI & Analytics**: Python 3 foundational risk model, rule-based inference engine.
- **Database**: Supabase / PostgreSQL schema with Row Level Security (RLS) policies provided in `schema.sql` and `supabase/migrations/20260101_init.sql`, with responsive local storage fallback for interactive demonstration.

---

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Run the full-stack dev server
npm run dev
```

Server will run on `http://localhost:3000`.

---

## 🛡️ Emergency Disclaimer
SafeSakhi is designed to supplement, not replace, existing national emergency response protocols. In situations of acute danger, users should always directly dial official emergency helplines such as **112** (National Emergency) or **181** (Women Helpline).
