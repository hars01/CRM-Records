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
- 🔒 **Secure** — JWT Authentication, Role-Based Access Control (RBAC), Rate limiting, CORS, Helmet headers
- 👥 **Role Management** — Owner, Manager, Sales Executive, and Support hierarchies
- 📅 **Meetings & Tasks** — Built-in assignment and scheduling modules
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

### 4. Activate Owner Account
1. Go to `http://localhost:3000/login`
2. Switch to the **Owner Activate** tab.
3. Enter your configured `OWNER_ACCESS_CODE` (default: `OWNER-ACTIVATE-2024`).
4. Set up your name, email, and password.
5. You can now use these credentials to log in, and you can create Managers, Sales Executives, and Support staff from the **Team Members** page.

## Role-Based Access Control (RBAC)

GrowEasy CRM enforces strict access control across both the Frontend UI and Backend APIs.

### Roles & Permissions
- **OWNER**: Full system access. Can view all data, assign leads to Managers, create any employee role (except another Owner), and configure system settings.
- **MANAGER**: Can view and manage data assigned to their team. Can create and manage Sales Executives and Support staff.
- **SALES_EXECUTIVE**: Can only view their own profile, their assigned leads, and their own tasks/meetings.
- **SUPPORT**: Can view assigned support tickets and their own tasks/meetings. Cannot own leads.

### Features
- **Strict Hierarchy**: Higher roles can create and manage lower roles. Soft-deletion is used to prevent accidental data loss.
- **Audit Logging**: Important actions (Employee creation, Lead assignment, Meeting scheduling, Login) are silently logged to the database.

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
| `MONGO_URI` | `mongodb://localhost:27017/groweasy` | MongoDB Connection URI |
| `JWT_SECRET` | `fallback_secret` | Secret key for signing JWTs |
| `JWT_EXPIRE` | `30d` | Expiration time for JWTs |
| `OWNER_ACCESS_CODE` | `OWNER-ACTIVATE-2024` | Secret code to activate the first OWNER account |

## License

MIT © GrowEasy CRM
