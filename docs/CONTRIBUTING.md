# ai-dash — Contributing Guide

## Development Setup

```bash
# Clone
git clone https://github.com/charana555/ai-dash.git
cd ai-dash

# Install dependencies
npm install --legacy-peer-deps

# Set up environment
cp .env.example .env
# Edit .env with your database URL and JWT secret

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Start dev server (hot reload)
npm run start:dev
```

### Docker Alternative

```bash
docker-compose up -d    # Starts Postgres + backend with auto-migration
```

## Branching Strategy

- `main` — Protected branch. Only merged PRs land here.
- `feat/<feature-name>` — New features (e.g., `feat/wiki-search`)
- `fix/<bug-description>` — Bug fixes
- `chore/<task>` — Maintenance, deps, config

### Commit Conventions

Use conventional commits:
```
feat: add wiki search endpoint
fix: correct account balance on transaction delete
chore: update prisma to 6.19
docs: add architecture decision record for MCP
```

## CI Workflow

| Trigger | What Runs |
|---------|-----------|
| Push to non-main branch | Lint, build, test |
| PR to main | Lint, build, test, Docker build + push to GHCR |
| Merge to main | (Future: auto-deploy) |

See `docs/decisions/003-ci-strategy.md` for rationale.

## Code Conventions

- **TypeScript strict mode** — enabled in tsconfig.json
- **Validation** — all inputs validated with class-validator DTOs
- **Swagger** — every controller and endpoint has `@ApiTags` and `@ApiOperation`
- **Guards** — JWT for user endpoints, API key for MCP endpoints
- **Error handling** — NestJS exceptions (NotFoundException, UnauthorizedException, etc.)
- **Formatting** — Prettier (config in `.prettierrc`)
- **Linting** — oxlint (config in `oxlint.json`)

## Adding a New Module

1. Create `src/modules/<name>/` with:
   - `<name>.module.ts`
   - `<name>.controller.ts`
   - `<name>.service.ts`
   - `dto/index.ts`
2. Add the module to `src/app.module.ts` imports
3. Add any new models to `prisma/schema.prisma` and run `npx prisma migrate dev`
4. If the module should be MCP-accessible, add tools to `src/modules/mcp/mcp.service.ts`

## Project Documentation

Update `docs/STATUS.md` when features are completed or started.
Create a new ADR in `docs/decisions/` for any significant architectural decision.
