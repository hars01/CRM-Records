# GrowEasy CRM — Intelligent CSV Importer

> AI-powered CSV import tool that maps any lead export (Facebook, Google Ads, Excel) to the GrowEasy CRM schema using Google Gemini.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![Express](https://img.shields.io/badge/Express-4.19-green)](https://expressjs.com/)
[![Chakra UI](https://img.shields.io/badge/Chakra_UI-2.10-teal)](https://chakra-ui.com/)

## Features

- 🧠 **AI-powered field mapping** — Gemini 1.5 Flash maps arbitrary CSV columns to CRM schema
- 🎨 **4-step UI** — Upload → Preview → Confirm → Results
- 📊 **TanStack Table** — Paginated, scrollable, responsive tables
- 🚀 **Fast CSV parsing** — Papaparse in-browser, csv-parse on server
- 🔒 **Secure** — File validation, rate limiting, CORS, Helmet headers
- 📦 **Export** — Download results as CSV or JSON
- 🌙 **Dark mode** — Full dark/light theme

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router) + TypeScript |
| UI | Chakra UI v2 + Framer Motion |
| CSV (client) | Papaparse |
| Table | TanStack React Table v8 |
| Backend | Node.js 20 + Express + TypeScript |
| CSV (server) | csv-parse |
| AI | Google Gemini 1.5 Flash |
| Validation | Zod |
| Logging | Winston |

## Quick Start

### Prerequisites
- Node.js 20+
- npm 10+
- A [Gemini API key](https://aistudio.google.com/app/apikey)

### 1. Clone & Install

```bash
git clone <your-repo>
cd CRM

# Install backend dependencies
cd backend && npm install && cd ..

# Install frontend dependencies
cd frontend && npm install && cd ..
```

### 2. Configure Environment

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env and add your GEMINI_API_KEY

# Frontend
cp frontend/.env.example frontend/.env.local
```

### 3. Run Development Servers

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# → Server running on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# → App running on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Reference

### `POST /api/v1/import`
Upload CSV for full AI processing.

- **Content-Type:** `multipart/form-data`
- **Field:** `file` (CSV file, max 5MB)

**Response:**
```json
{
  "success": true,
  "data": {
    "records": [...],
    "totalImported": 45,
    "totalSkipped": 5,
    "skippedRows": [...],
    "processingTime": 8432,
    "originalTotalRows": 50
  }
}
```

### `POST /api/v1/import/preview`
Parse CSV only (no AI) — returns first 100 rows for preview.

### `GET /health`
Health check endpoint.

## CRM Schema

Each imported lead contains:

| Field | Type | Description |
|-------|------|-------------|
| `created_at` | ISO 8601 | Date of lead creation |
| `name` | string | Full name |
| `email` | string | Email address |
| `country_code` | string | e.g. `+91` |
| `mobile_without_country_code` | string | Digits only |
| `company` | string | Company name |
| `city` | string | City |
| `state` | string | State / Province |
| `country` | string | Country |
| `lead_owner` | string | Assigned salesperson |
| `crm_status` | enum | See below |
| `crm_note` | string | Notes |
| `data_source` | enum | See below |
| `possession_time` | string | Property timeline |
| `description` | string | Additional info |

**CRM Statuses:** `NEW`, `GOOD_LEAD_FOLLOW_UP`, `NOT_INTERESTED`, `NOT_REACHABLE`, `JUNK_LEAD`, `INTERESTED`, `CONVERTED`, `LOST`

**Data Sources:** `FACEBOOK`, `GOOGLE_ADS`, `WEBSITE`, `REFERRAL`, `MANUAL`, `LINKEDIN`, `INSTAGRAM`, `EMAIL_CAMPAIGN`, `OTHER`

## Docker

```bash
# Copy and fill in env vars first
cp backend/.env.example .env

# Run both services
docker-compose up --build
```

## Project Structure

```
CRM/
├── backend/
│   ├── src/
│   │   ├── config/       # Env vars, logger
│   │   ├── controllers/  # HTTP handlers
│   │   ├── middleware/   # Error handler, file validator
│   │   ├── routes/       # Express routes
│   │   ├── services/     # CSV parsing, LLM client, mapping
│   │   ├── types/        # CRM TypeScript interfaces
│   │   └── utils/        # Prompt builder, response parser
│   └── package.json
└── frontend/
    ├── src/
    │   ├── app/          # Next.js pages (upload, preview, confirm, results)
    │   ├── components/   # UI components
    │   ├── context/      # CSV state context
    │   ├── styles/       # Theme + globals
    │   └── utils/        # CSV parser, API client
    └── package.json
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `GEMINI_API_KEY` | — | **Required.** Gemini API key |
| `AI_PROVIDER` | `gemini` | `gemini` or `openai` |
| `AI_MODEL` | `gemini-1.5-flash` | LLM model to use |
| `PORT` | `5000` | Backend port |
| `FRONTEND_URL` | `http://localhost:3000` | CORS allowed origin |
| `MAX_FILE_SIZE_MB` | `5` | Maximum CSV file size |
| `MAX_ROWS_PER_BATCH` | `20` | Rows sent per LLM call |

## License

MIT © GrowEasy CRM
