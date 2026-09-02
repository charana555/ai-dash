# ai-dash — Project Status

_Last updated: 2026-09-02_

## ✅ Completed

- [x] NestJS project scaffold (strict mode, Vitest, oxlint)
- [x] Prisma schema with all data models (User, ApiKey, WikiPage, Account, Category, Transaction, FileTransfer)
- [x] Initial Prisma migration (20260902142434_init, generated via migrate diff, validated against the Postgres grammar)
- [x] Prisma module (global, lifecycle-managed)
- [x] Auth module: JWT signup/login/refresh, API key CRUD for MCP access
- [x] Wiki module: CRUD, hierarchical tree, tag filtering, slug-based routing
- [x] Finance module: Accounts, Categories, Transactions, Summary with category breakdown
- [x] File Manager module: List files, move files via rclone, transfer history
- [x] MCP module: Tool registry, tool execution, API key auth guard
- [x] Docker: Multi-stage Dockerfile, docker-compose with Postgres
- [x] CI: GitHub Actions (quality checks on push/PR, Docker build+push to GHCR on PR to main)
- [x] Swagger/OpenAPI auto-generated docs
- [x] Project documentation (docs/ folder with ADRs)

## 🔨 In Progress

- [ ] Frontend (ai-dash-web) — Vite + React + shadcn/ui scaffold (PR open)

## 📋 Planned

- [ ] Frontend wiki viewer with markdown rendering
- [ ] Frontend finance dashboard with charts
- [ ] Frontend file manager UI
- [ ] Wiki full-text search (PostgreSQL tsvector)
- [ ] Finance recurring transactions
- [ ] Finance budget tracking
- [ ] File manager batch operations
- [ ] MCP streaming responses (SSE)
- [ ] Deployment to k3s cluster
- [ ] User settings/preferences module

## 🔲 Future Ideas

- Calendar integration
- Habit tracker
- Bookmark manager
- Notification system
