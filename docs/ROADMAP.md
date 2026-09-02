# ai-dash — Roadmap

## Milestones

### M1: Foundation (Current)
- [x] Backend scaffold with NestJS, Prisma, PostgreSQL
- [x] Auth (JWT + API keys for MCP)
- [x] Wiki CRUD module
- [x] Finance module (accounts, categories, transactions, summary)
- [x] File Manager module (list, move, history)
- [x] MCP module (tool registry + executor)
- [x] Docker + docker-compose
- [x] CI (GitHub Actions)
- [x] Initial Prisma migration (20260902142434_init)
- [ ] Frontend scaffold (ai-dash-web)

### M2: Frontend MVP
- [ ] Auth pages (login, signup)
- [ ] Wiki viewer with markdown rendering (react-markdown)
- [ ] Wiki editor with live preview
- [ ] Finance dashboard with charts (shadcn/ui charts)
- [ ] Transaction list + add/edit modal
- [ ] File manager browser UI
- [ ] Responsive layout with sidebar navigation

### M3: Polish & Deploy
- [ ] Dark mode support
- [ ] Settings page (API key management UI)
- [ ] Deployment to k3s cluster
- [ ] Domain + TLS (cert-manager)
- [ ] Database backups

### M4: Feature Expansion
- [ ] Wiki full-text search (PostgreSQL tsvector)
- [ ] Finance recurring transactions
- [ ] Finance budget tracking with alerts
- [ ] File manager batch operations
- [ ] MCP streaming responses (SSE)
- [ ] Calendar integration
- [ ] Notification system

## Priority Levels

| Priority | Features |
|----------|----------|
| P0 (Now) | Frontend scaffold, initial migration, wiki viewer, finance dashboard |
| P1 (Next) | File manager UI, dark mode, k3s deployment |
| P2 (Later) | Search, recurring transactions, budgets, batch file ops |
| P3 (Future) | Calendar, notifications, MCP streaming, settings UI |
