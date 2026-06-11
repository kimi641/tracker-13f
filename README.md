# 📊 13F Tracker — US Institutional Holdings Monitor

A full-stack web application for tracking **SEC 13F filings** from top institutional investors, built with Node.js + Express and React + Vite.

![Tech Stack](https://img.shields.io/badge/backend-Node.js%20%2B%20Express-339933?logo=node.js)
![Tech Stack](https://img.shields.io/badge/frontend-React%20%2B%20Vite-61DAFB?logo=react)
![Tech Stack](https://img.shields.io/badge/charts-Recharts-22b5bf)
![Tech Stack](https://img.shields.io/badge/database-better--sqlite3-003b57?logo=sqlite)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Features

| # | Feature | Description |
|---|---------|-------------|
| 🏦 | **Institution List** | Browse tracked institutions (Berkshire Hathaway, Bridgewater, ARK Invest, Renaissance Technologies, and more). Search, view latest portfolio value, filing dates. |
| 📋 | **Holdings Detail** | Full holdings breakdown per quarter — ticker, company name, shares, market value, weight %. Sortable table with visual weight bars. |
| 🔄 | **Quarterly Comparison** | Diff view showing **new positions**, **closed positions**, **increased** and **decreased** allocations between any two quarters. |
| 📈 | **Trend Chart** | Interactive Recharts line chart tracking TOP holdings' market value across quarters. Toggle individual holdings, adjust Top N count. |
| 🔗 | **SEC EDGAR Sync** | Built-in sync service fetches live 13F filings from the SEC EDGAR REST API. Includes an XML parser for the 13F information table. |

---

## 🏗️ Tech Stack

### Backend (Port `11451`)
- **Node.js** + **Express** — RESTful API server
- **better-sqlite3** — Zero-config local SQLite database
- **SEC EDGAR API** — Free, public SEC data via `data.sec.gov`

### Frontend (Port `5173`, proxies API to `11451`)
- **React 18** — UI framework
- **Vite 6** — Build tool & dev server
- **Recharts** — Composable charting library
- **React Router v6** — Client-side routing
- **Axios** — HTTP client

---

## 📁 Project Structure

```
tracker-13f/
├── server/
│   ├── package.json
│   └── src/
│       ├── index.js              # Express entry point
│       ├── db.js                 # Database schema & connection
│       ├── seed.js               # Demo data seeder (8 institutions)
│       ├── routes/
│       │   ├── institutions.js   # GET /api/institutions, /:id/trend
│       │   ├── holdings.js       # GET /api/holdings, /compare
│       │   └── sync.js           # POST /api/sync (SEC EDGAR)
│       └── services/
│           └── edgar.js          # SEC EDGAR API client & 13F XML parser
├── client/
│   ├── package.json
│   ├── vite.config.js            # Dev proxy to :11451
│   ├── index.html
│   └── src/
│       ├── main.jsx              # React entry
│       ├── App.jsx               # Router setup
│       ├── api.js                # Axios API wrapper
│       ├── components/
│       │   └── Layout.jsx        # Navigation bar
│       └── pages/
│           ├── InstitutionList.jsx    # Home page
│           ├── HoldingsDetail.jsx     # Portfolio detail
│           ├── QuarterlyComparison.jsx # Diff analysis
│           └── TrendChart.jsx         # Recharts trends
└── package.json                  # Root (concurrently scripts)
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/tracker-13f.git
cd tracker-13f

# Install all dependencies
cd server && npm install && cd ../client && npm install && cd ..
```

### 2. Start Both Servers

```bash
# Terminal 1 — Backend API Server (port 11451)
cd server && npm start

# Terminal 2 — Frontend Dev Server (port 5173)
cd client && npm run dev
```

Or use the root-level script to run both concurrently:

```bash
npm install           # installs concurrently at root level
npm run dev           # starts both server & client
```

### 3. Open the App

Visit **`http://localhost:5173`** in your browser.

> The Vite dev server automatically proxies `/api/*` requests to the Express backend on port `11451`.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/institutions` | List all institutions with latest filing stats |
| `GET` | `/api/institutions/:id` | Single institution with filing history |
| `GET` | `/api/institutions/:id/filings` | All quarterly filings for an institution |
| `GET` | `/api/institutions/:id/trend?top=10` | TOP holdings trend data (for Recharts) |
| `GET` | `/api/holdings?institution_id=1&quarter=2025Q1` | Full holdings for a quarter |
| `GET` | `/api/holdings/compare?institution_id=1&q1=2024Q4&q2=2025Q1` | Diff between two quarters |
| `GET` | `/api/sync/status` | Check sync job status |
| `POST` | `/api/sync` | Trigger SEC EDGAR data sync |

### Example Response: Compare Holdings

```json
{
  "success": true,
  "data": {
    "summary": {
      "newCount": 1,       "closedCount": 1,
      "increasedCount": 10, "decreasedCount": 1,
      "totalValueChange": 8000000000
    },
    "newPositions": [
      { "ticker": "AMZN", "companyName": "Amazon.com Inc.", "marketValue": 2400000000 }
    ],
    "increased": [
      { "ticker": "BAC", "valueChange": 3000000000, "valueChangePct": 6.1 }
    ],
    "decreased": [
      { "ticker": "AAPL", "valueChange": -11000000000, "valueChangePct": -25.0 }
    ]
  }
}
```

---

## 🔄 SEC EDGAR Sync

The app seeds itself with **demo data** (8 institutions, 2-4 quarters each) on first run. To fetch **real, live 13F data** from the SEC:

```bash
# Trigger a sync for all tracked institutions
curl -X POST http://localhost:11451/api/sync

# Check sync progress
curl http://localhost:11451/api/sync/status
```

> **Note**: The SEC enforces a rate limit of ~10 requests/second. The sync service includes automatic retry with backoff and processes filings at a conservative pace.

---

## 🎨 Design

The UI uses a **dark professional theme** optimized for financial data:

- **Background**: `#0f1117` deep navy
- **Cards**: `#1a1d2e` / `#212433`
- **Accent**: Blue (`#3b82f6`) for primary actions
- **Green/Red**: For positive/negative value changes
- **Tabular Numerals**: For consistent number alignment

---

## 📝 Demo Data

Pre-seeded institutions and their approximate 13F profile sizes:

| Institution | Recent Portfolio | # Quarters |
|------------|------------------|------------|
| Berkshire Hathaway | ~$275B | 4 (2024Q2–2025Q1) |
| Renaissance Technologies | ~$68B | 2 |
| Bridgewater Associates | ~$21.5B | 2 |
| Pershing Square | ~$15.2B | 2 |
| ARK Invest | ~$10.6B | 2 |
| Third Point | ~$10.5B | 2 |
| Baupost Group | ~$8.8B | 2 |
| Soros Fund Management | ~$7.1B | 2 |

---

## 📄 License

MIT — free for personal and commercial use.

---

## ⚠️ Disclaimer

This tool uses publicly available SEC EDGAR data. 13F filings are required by the SEC for institutional investment managers with >$100M in assets under management. Data is filed quarterly with a 45-day lag.

**Not financial advice.** For informational and educational purposes only.
