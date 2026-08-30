# ADR-002: NestJS + Prisma + PostgreSQL

**Date:** 2026-08-30
**Status:** Accepted

## Context

Choosing the backend framework, ORM, and database for a project designed to grow from 3 features
to 10+. The user had prior experience with NestJS (ft_backend), Hono (Finance-Tracker), Prisma,
and TypeORM.

## Decision

**NestJS 12** + **Prisma 6** + **PostgreSQL 17**.

## Rationale

### NestJS over Hono/Express
- **Module system** — each feature is a module with DI, controllers, services. Scales cleanly.
- **Familiarity** — user built `ft_backend` with NestJS 10
- **Built-in support** — Swagger, validation, guards, interceptors all first-class
- **TypeScript-first** — strict mode, decorators, end-to-end type safety

### Prisma over TypeORM
- **Type safety** — generated types from schema, no manual type definitions
- **Migration DX** — `prisma migrate dev` is interactive and safe
- **Less boilerplate** — no entity classes, decorators, repositories
- **Schema as source of truth** — single `.prisma` file defines everything

### PostgreSQL
- **Proven** — user has used it before
- **JSON columns** — flexible for wiki content metadata
- **Array columns** — native support for tags on wiki pages
- **Excellent Prisma support**

## Trade-offs

- Prisma 8 (RC) had breaking issues; pinned to Prisma 6 (stable LTS)
- NestJS has more boilerplate than Hono for simple APIs, but pays off at scale
