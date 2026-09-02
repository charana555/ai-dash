# ADR-001: Two-Repo Split (Frontend + Backend)

**Date:** 2026-08-30
**Status:** Accepted

## Context

ai-dash is a control center with both a web UI and an API backend. We needed to decide between
a monorepo (e.g., Turborepo with frontend+backend in one repo) or two separate repos.

## Decision

Use **two separate repos**: `ai-dash` (backend) and `ai-dash-web` (frontend).

## Rationale

- **Independent deployment cycles** — frontend and backend evolve at different paces
- **Separate CI pipelines** — each repo has its own Docker image, tests, and release flow
- **Clear ownership** — backend PRs don't trigger frontend builds and vice versa
- **Simpler tooling** — no monorepo tooling overhead (Turborepo, pnpm workspaces)
- **GitHub branch protection** — already set up on `ai-dash`, can independently protect `ai-dash-web`

## Trade-offs

- Cross-repo type sharing requires manual sync (acceptable — we use Swagger for API contract)
- Two repos to clone/managed for development (mitigated by docker-compose for backend)
