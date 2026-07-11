# Production Readiness Guide

This document outlines the architecture, security, scaling, and deployment strategies that make the GrowEasy CRM CSV Importer ready for production environments.

## 1. Architecture Overview

The system is built on a decoupled **Client-Server architecture**:
- **Frontend (Client)**: Next.js (App Router) + Chakra UI + React. Handles UI state, browser-side file validation, and CSV previewing. It's built as a static/standalone app for edge deployment.
- **Backend (Server)**: Node.js + Express (ES Modules). Stateless API that handles the heavy lifting of parsing, AI orchestration, and validation.

### Why this is production-ready:
- **Statelessness**: The backend does not store session data. Every request is isolated, allowing the backend to be horizontally scaled infinitely (e.g., behind a load balancer).
- **Separation of Concerns**: The frontend handles the user experience, while the backend is strictly an API.

## 2. Security Measures

Data security and API abuse prevention are critical in production:

1. **Helmet.js**: Implemented on the Express backend to set secure HTTP headers (e.g., XSS Protection, Content Security Policy, hiding `X-Powered-By`).
2. **CORS Policy**: Configured to strictly allow requests only from the specified `FRONTEND_URL`.
3. **Rate Limiting**: `express-rate-limit` prevents brute-force attacks and abuse. (Default: 50 requests per 15 minutes per IP).
4. **File Validation (Multer)**:
   - Size limits enforced at the middleware level (Max 5MB).
   - In-memory storage (`multer.memoryStorage()`) prevents disk-fill attacks. No files are saved to the server's disk.
   - MIME type checking and CSV signature sniffing prevent malicious uploads.
5. **No Secret Leakage**: All API keys (e.g., `GEMINI_API_KEY`) reside purely on the backend. The frontend never communicates directly with the LLM.

## 3. Scalability & Resilience

Handling large CSVs and LLM rate limits requires robust engineering:

1. **Batch Processing**: The AI mapping service splits CSV rows into small batches (e.g., 20 rows). This prevents overwhelming the LLM token limits and avoids generic "Model Overloaded" errors.
2. **Exponential Backoff**: If the Gemini API fails or rate-limits the request, `llmClient.js` automatically retries up to 3 times with increasing delays (1s, 2s, 4s).
3. **Graceful Degradation**: If a single batch fails after all retries, the backend catches the error, marks those specific rows as "Skipped" with an error reason, and continues processing the rest of the CSV. It does not crash the entire import.
4. **Zod Validation**: LLM outputs are notoriously unpredictable. Zod enforces strict schema compliance. If the LLM hallucinates keys, Zod strips them. If it hallucinates values, Zod provides fallbacks or flags the row.

## 4. Deployment Strategies

### Docker (Recommended)
The repository includes production-optimized `Dockerfile`s for both frontend and backend.
- The **Backend** uses a multi-stage build, stripping `devDependencies` and running a lightweight Alpine Linux image.
- The **Frontend** uses Next.js `standalone` output mode, which drastically reduces the image size by only including necessary files.

**Deploying via Docker Compose:**
```bash
docker-compose -f docker-compose.yml up -d --build
```

### Serverless / Cloud Providers
- **Frontend (Vercel)**: Next.js is optimized for Vercel. Simply connect the GitHub repo, set the `NEXT_PUBLIC_API_URL` environment variable, and deploy.
- **Backend (AWS ECS / GCP Cloud Run / Render)**: 
  - Build the Docker image: `docker build -t groweasy-backend ./backend`
  - Push to a registry (ECR/GCR) and deploy. 
  - Ensure `PORT`, `FRONTEND_URL`, and `GEMINI_API_KEY` are injected via the cloud provider's Secrets Manager.

## 5. Future Enhancements for Massive Scale
While the current setup handles 5MB CSVs easily, to support 100MB+ files in the future:
1. **Message Queues**: Integrate RabbitMQ or AWS SQS. Instead of blocking the HTTP request, the backend would accept the file, return a `job_id`, and process the CSV in a background worker.
2. **WebSocket/SSE**: Push real-time progress updates to the frontend as the background worker processes batches.
3. **Database Integration**: Connect PostgreSQL or MongoDB to persist the mapped leads natively, rather than returning them as a JSON download.
