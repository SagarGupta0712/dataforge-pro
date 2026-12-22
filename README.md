# DataForge — Multi-Agent Analytics Platform

A full-stack data analytics platform with a **FastAPI** backend and **React + Vite** frontend, powered by four specialized Claude AI agents.

```
dataforge-pro/
├── backend/
│   ├── main.py                    ← FastAPI app + CORS + router mounts
│   ├── requirements.txt
│   ├── .env.example
│   ├── models/
│   │   └── schemas.py             ← Pydantic request/response models
│   ├── routers/
│   │   ├── data.py                ← POST /data/upload  · POST /data/clean
│   │   ├── analysis.py            ← GET /analysis/eda  · GET /analysis/dashboard
│   │   └── agents.py              ← POST /agents/run   · POST /agents/run-all
│   └── services/
│       ├── data_service.py        ← pandas parse, clean, session store
│       ├── eda_service.py         ← stats, correlations, histograms
│       ├── dashboard_service.py   ← KPIs + Chart.js data builder
│       └── agent_service.py       ← Claude API multi-agent calls
│
└── frontend/
    ├── package.json
    ├── vite.config.js             ← proxy /data,/analysis,/agents → :8000
    ├── public/
    │   └── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx                ← BrowserRouter + routes + Toaster
        ├── context/
        │   └── AppContext.jsx     ← global state (session, data, agents)
        ├── services/
        │   └── api.js             ← axios wrappers for every endpoint
        ├── components/
        │   ├── layout/
        │   │   ├── Header.jsx     ← logo, status pills, API key modal
        │   │   └── Sidebar.jsx    ← nav links + live agent status
        │   ├── ui/
        │   │   ├── AgentPanel.jsx ← reusable agent card with streaming sim
        │   │   ├── StatCard.jsx   ← KPI card with color accent bar
        │   │   └── DataTable.jsx  ← generic scrollable table
        │   └── charts/
        │       └── ChartBox.jsx   ← Chart.js bar/line/doughnut/scatter
        ├── pages/
        │   ├── Home.jsx           ← landing, agent cards, pipeline visual
        │   ├── Ingest.jsx         ← drag-drop upload + demo datasets
        │   ├── Clean.jsx          ← FeatureBot + 8 cleaning operations
        │   ├── EDA.jsx            ← summary/dist/corr/outliers tabs
        │   ├── Dashboard.jsx      ← DashBot + DesignBot + live charts
        │   └── Insights.jsx       ← CopyBot + run-all agents
        └── styles/
            ├── globals.css        ← design tokens, reset, animations
            └── app.css            ← all component styles
```

---

## Quickstart

### 1 — Backend

```bash
cd backend

# Create virtualenv
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy env file (optional — API key is passed per-request from the UI)
cp .env.example .env

# Start server (auto-reload)
uvicorn main:app --reload --port 8000
```

API docs available at: **http://localhost:8000/docs**

---

### 2 — Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open: **http://localhost:5173**

---

## Using the App

1. **Upload Data** — drag a CSV/Excel/JSON file onto the Ingest page, or click a demo dataset card
2. **Clean** — select cleaning operations (remove duplicates, fill nulls, trim strings, etc.)
3. **EDA** — explore summary stats, distributions, correlation heatmap, and outlier detection
4. **Dashboard** — view auto-generated KPI cards and Chart.js charts
5. **AI Insights** — set your Anthropic API key in the header, then run any or all four agents:
   - **FeatureBot** — data quality & feature engineering ideas
   - **DesignBot** — visualization & layout recommendations
   - **CopyBot** — executive summary & data narrative
   - **DashBot** — dashboard architecture specification

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/data/upload` | Upload file → parse → session |
| GET | `/data/preview/{sid}` | First N rows of clean data |
| GET | `/data/stats/{sid}` | Row/null/duplicate counts |
| POST | `/data/clean/{sid}` | Apply cleaning operations |
| GET | `/analysis/eda/{sid}` | Full EDA (stats, corr, histograms) |
| GET | `/analysis/dashboard/{sid}` | KPIs + Chart.js chart data |
| POST | `/agents/run` | Single agent (feature/design/copy/dash) |
| POST | `/agents/run-all` | All 4 agents in parallel |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.11, FastAPI, Uvicorn |
| Data | pandas, numpy, scipy, openpyxl |
| AI | Anthropic Claude (claude-sonnet-4) |
| Frontend | React 18, Vite, React Router v6 |
| Charts | Chart.js 4, react-chartjs-2 |
| File Upload | react-dropzone |
| HTTP | axios |
| Notifications | react-hot-toast |
