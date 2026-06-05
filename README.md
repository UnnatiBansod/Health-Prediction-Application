### Health Prediction Application 

---

## Tech Stack
| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18 + Vite                     |
| Backend    | Node.js + Express                   |
| Database   | SQLite (via better-sqlite3)         |
| AI/ML API  | ML Model / Google Gemini 1.5 Flash (Free Tier) |

**100% JavaScript** — one language for frontend and backend!

---

## Features
- ✅ Full **CRUD** – Create, Read, Update, Delete patient records
- ✅ **AI-powered health prediction** via Machine Learning Custom Pre-trained Model or Gemini (auto-fills Remarks)
- ✅ **Input validation** (email format, DOB not future, numeric blood values)
- ✅ **Persistent SQLite** storage (no database setup needed)
- ✅ Color-coded **blood value badges** (normal vs abnormal)
- ✅ **Stats dashboard**, live search, edit & delete modals
- ✅ Toast notifications and loading states

---

## Project Structure
```
mira_health/
├── backend/
│   ├── server.js         ← Express API, CRUD, ML Model / Open API Key , validation
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── vite.config.js    ← Proxies /api → Express backend
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── api/patients.js
│       └── components/
│           ├── PatientForm.jsx
│           ├── PatientTable.jsx
│           ├── StatsBar.jsx
│           ├── EditModal.jsx
│           ├── DeleteModal.jsx
│           └── Toast.jsx
└── README.md
```

---

## Setup & Run

### Prerequisites
- Node.js 18+ → https://nodejs.org
- Machine Learning trained model
- Free Gemini API Key → https://aistudio.google.com/app/apikey

---

### Step 1 — Backend
```bash
cd backend
npm install

# If you have any Open API Key then Set your Gemini API key but i am using Machine Learning Model to Predict the disease :
# Windows:
set GEMINI_API_KEY=your_key_here

# Mac/Linux:
export GEMINI_API_KEY=your_key_here

node server.js
# ✅ Running at http://localhost:5000
```

### Step 2 — Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
# ✅ Open http://localhost:5173
```

---

## API Endpoints
| Method | Endpoint           | Description                    |
|--------|--------------------|--------------------------------|
| GET    | /api/patients      | Get all patients               |
| POST   | /api/patients      | Add patient + AI prediction    |
| GET    | /api/patients/:id  | Get one patient                |
| PUT    | /api/patients/:id  | Update patient + re-run AI     |
| DELETE | /api/patients/:id  | Delete patient                 |

---

## Security Note
API key is read from environment variable `GEMINI_API_KEY` — never hardcoded.
The `.gitignore` excludes `node_modules/`, `mira.db`, and `.env`.
