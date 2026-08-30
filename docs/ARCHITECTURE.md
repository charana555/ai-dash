# ai-dash — Architecture

## High-Level Architecture

```
┌──────────────┐     REST/JWT      ┌──────────────────┐
│  ai-dash-web │ ◄─────────────── │   ai-dash API    │
│  (Frontend)  │ ──────────────── │   (NestJS)       │
│  Vite+React  │                  │                  │
└──────────────┘                  │  ┌────────────┐  │
                                  │  │ AuthModule │  │
┌──────────────┐  MCP/API-Key     │  │  JWT+APIKey│  │
│  AI Agents   │ ◄─────────────── │  └────────────┘  │
│  (Hermes)    │ ──────────────── │  ┌────────────┐  │
└──────────────┘                  │  │WikiModule  │  │
                                  │  └────────────┘  │
                                  │  ┌────────────┐  │
                                  │  │FinanceMod  │  │
                                  │  └────────────┘  │
                                  │  ┌────────────┐  │
                                  │  │FileMgrMod  │  │
                                  │  └────────────┘  │
                                  │  ┌────────────┐  │
                                  │  │ McpModule  │  │
                                  │  └────────────┘  │
                                  └────────┬─────────┘
                                           │
                                  ┌────────▼─────────┐
                                  │   PostgreSQL     │
                                  └──────────────────┘
```

## Module Architecture

Each feature is a self-contained NestJS module with:
- **Controller** — REST endpoints + Swagger decorators
- **Service** — Business logic, Prisma queries
- **DTO** — Validation with class-validator

### PrismaModule (Global)
- `PrismaService` extends `PrismaClient`
- Connects on init, disconnects on destroy
- Available to all modules without re-importing

### AuthModule
- **JWT Strategy**: Bearer token auth for web users
- **API Key Strategy**: Custom passport strategy for MCP agent access
- **Endpoints**: signup, login, refresh, API key CRUD
- API keys are hashed with bcrypt, format: `aid_<uuid>`

### WikiModule
- **Data**: WikiPage (slug, title, markdown content, parent, tags, order)
- **Endpoints**: CRUD + tree view + tag filtering
- Pages are hierarchical (parent/children), slug-based routing

### FinanceModule
- **Data**: Account, Category, Transaction
- **Endpoints**: Full CRUD for each + summary endpoint
- Summary returns income/expense totals + breakdown by category
- Transactions update account balances atomically (Prisma transactions)

### FileManagerModule
- **Data**: FileTransfer (tracks move operations)
- **Endpoints**: List files, move file, transfer history
- Uses `rclone copyto` + `rm` for cross-filesystem moves
- Mount path configurable via `RCLONE_MOUNT_PATH`

### McpModule
- **Service**: Tool registry + executor
- **Controller**: `GET /mcp/tools`, `POST /mcp/execute`
- Protected by `ApiKeyAuthGuard`
- Each tool has: name, description, JSON Schema input
- Tools delegate to WikiService/FinanceService (same business logic as REST)

## Data Models

See `prisma/schema.prisma` for the full schema. Key relationships:

```
User ─┬─ ApiKey (1:N)
      ├─ WikiPage (1:N, as author)
      └─ Transaction (1:N)

WikiPage ── WikiPage (self-referential, parent/children)

Account ── Transaction (1:N)
Category ── Transaction (1:N, optional)

FileTransfer (standalone, tracks file operations)
```

## API Routes

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/signup | - | Register |
| POST | /api/auth/login | - | Login |
| POST | /api/auth/refresh | JWT | Refresh token |
| POST | /api/auth/api-keys | JWT | Create API key |
| GET | /api/auth/api-keys | JWT | List API keys |
| DELETE | /api/auth/api-keys/:id | JWT | Revoke API key |
| GET | /api/wiki | - | List pages |
| GET | /api/wiki/tree | - | Page tree |
| GET | /api/wiki/:slug | - | Get page |
| POST | /api/wiki | JWT | Create page |
| PUT | /api/wiki/:slug | JWT | Update page |
| DELETE | /api/wiki/:slug | JWT | Delete page |
| GET | /api/finance/accounts | JWT | List accounts |
| POST | /api/finance/accounts | JWT | Create account |
| GET | /api/finance/categories | JWT | List categories |
| POST | /api/finance/categories | JWT | Create category |
| GET | /api/finance/transactions | JWT | List transactions |
| POST | /api/finance/transactions | JWT | Create transaction |
| DELETE | /api/finance/transactions/:id | JWT | Delete transaction |
| GET | /api/finance/summary | JWT | Financial summary |
| GET | /api/files/list | JWT | List files |
| POST | /api/files/move | JWT | Move file |
| GET | /api/files/transfers | JWT | Transfer history |
| GET | /api/mcp/tools | API Key | List MCP tools |
| POST | /api/mcp/execute | API Key | Execute MCP tool |
