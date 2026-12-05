# SecureTrack – Automated DevSecOps Platform

SecureTrack is an enterprise-style Student Management Platform built with a containerized full-stack architecture and automated DevSecOps pipeline.

## Phase 1 Stack (Active)

- **Frontend:** React 19, Vite 6, Lucide Icons (containerized with multi-stage `node:22-alpine` / `nginx:1.27-alpine`)
- **Backend:** Node.js 22, Express.js, Zod validation, Helmet, CORS, Rate Limiting
- **Database:** PostgreSQL 17 (`postgres:17-alpine`) with Prisma ORM
- **Orchestration:** Docker & Docker Compose (no local Node.js, npm, or PostgreSQL installation required)

## Quick Start

1. Ensure `.env` exists (copied from `.env.example`):
   ```powershell
   Copy-Item .env.example .env
   ```
2. Build and start all services:
   ```powershell
   docker compose up --build -d
   ```
3. Verify services:
   - Frontend: http://localhost:5173
   - Backend Health: http://localhost:5000/api/health
   - Students API: http://localhost:5000/api/students

## Useful Docker Commands

```powershell
# View service status
docker compose ps

# Run Prisma migrations inside the backend container
docker compose exec backend npx prisma migrate deploy

# Seed initial roles and sample students
docker compose exec backend npm run prisma:seed

# Tail logs
docker compose logs -f backend
```

