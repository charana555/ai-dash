# ai-dash — Project Overview

## What is ai-dash?

ai-dash is a personal control center — a unified backend API that centralizes personal workflows:
wiki, finance tracking, file management, and AI agent integration.

## Vision

Instead of scattered tools (Excel sheets, internal notes, SSH-ing to move files), ai-dash provides
one API that serves both a web UI (via ai-dash-web) and AI agents (via MCP). Everything is queryable,
structured, and extensible.

## Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | NestJS 12 (TypeScript) | Modular architecture, DI, familiar from ft_backend |
| ORM | Prisma 6 | Type-safe, excellent migration DX |
| Database | PostgreSQL 17 | Proven, JSON columns for flexibility |
| Auth | JWT + API Keys | Dual auth: users (JWT) and AI agents (API keys) |
| Validation | class-validator | NestJS-native, decorator-based |
| API Docs | Swagger/OpenAPI | Auto-generated from decorators |
| MCP | Custom integration | AI agents call structured tools |
| Testing | Vitest | Fast, modern, NestJS-compatible |
| Linting | oxlint + Prettier | Fast linter, consistent formatting |

## Repos

| Repo | Role | URL |
|------|------|-----|
| ai-dash | Backend API | https://github.com/charana555/ai-dash |
| ai-dash-web | Frontend SPA | https://github.com/charana555/ai-dash-web |

## Docker

Both repos are fully dockerized. `docker-compose up` in the backend repo starts Postgres + the API.
The frontend is served via Nginx in production.

## See Also

- [STATUS.md](./STATUS.md) — Current development status
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Detailed architecture
- [ROADMAP.md](./ROADMAP.md) — Planned features
- [CONTRIBUTING.md](./CONTRIBUTING.md) — Development guide
