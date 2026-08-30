# ai-dash — Personal Control Center

A unified backend API for managing personal workflows: wiki, finance tracking, file management, and AI agent integration via MCP.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | NestJS 12 (TypeScript) |
| ORM | Prisma 6 |
| Database | PostgreSQL 17 |
| Auth | JWT (access + refresh) + API Keys (for MCP) |
| Validation | class-validator + class-transformer |
| API Docs | Swagger/OpenAPI |
| AI Agent Interface | MCP (Model Context Protocol) |
| Testing | Vitest |
| Linting | oxlint + Prettier |

## Features

- **Wiki** — Markdown pages with hierarchical structure, tags, and search
- **Finance** — Accounts, categories, transactions, summaries with category breakdown
- **File Manager** — Browse and move files on rclone mount points
- **MCP** — Structured tool interface for AI agents to interact with all features

## Quick Start

```bash
# Copy env
cp .env.example .env

# Start everything (Postgres + Backend)
docker-compose up -d

# API runs at http://localhost:3000
# Swagger docs at http://localhost:3000/api/docs
```

## Development

```bash
npm install --legacy-peer-deps
npx prisma generate
npx prisma migrate dev

npm run start:dev    # Hot reload
npm run lint         # oxlint
npm run test         # Vitest
npm run build        # Production build
```

## Project Structure

```
src/
├── main.ts                    # Bootstrap, Swagger, CORS
├── app.module.ts              # Root module
├── prisma/                    # Prisma service & module
├── common/
│   └── interceptors/          # Logging, etc.
└── modules/
    ├── auth/                  # JWT + API key auth
    ├── wiki/                  # Wiki CRUD + tree
    ├── finance/               # Accounts, categories, transactions
    ├── file-manager/          # File operations on rclone mount
    └── mcp/                   # MCP tool registry for AI agents
```

## CI Strategy

- **On any push/PR to non-main branches**: lint, type-check, build, test
- **On PR to main**: build Docker image, tag with commit SHA + PR number, push to GHCR
- See `.github/workflows/ci.yml` and `docs/decisions/003-ci-strategy.md`

## Documentation

See `docs/` for detailed project documentation:
- [OVERVIEW.md](docs/OVERVIEW.md) — Project vision and architecture
- [STATUS.md](docs/STATUS.md) — What's done, in progress, planned
- [ARCHITECTURE.md](docs/ARCHITECTURE.md) — Module breakdown and data models
- [ROADMAP.md](docs/ROADMAP.md) — Feature pipeline and milestones
- [CONTRIBUTING.md](docs/CONTRIBUTING.md) — Dev setup, conventions, CI

## Related Repos

- **Frontend**: [ai-dash-web](https://github.com/charana555/ai-dash-web) — Vite + React + shadcn/ui
