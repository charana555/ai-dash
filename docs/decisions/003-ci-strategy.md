# ADR-003: CI Strategy

**Date:** 2026-08-30
**Status:** Accepted

## Context

The `main` branch is protected (no direct pushes). We need a CI strategy that provides fast
feedback during development while only building expensive Docker images on verified code.

## Decision

**Two-tier CI:**

1. **Quality checks on any push/PR to non-main branches:**
   - Lint (oxlint)
   - Build (nest build)
   - Test (Vitest)

2. **Docker image build + push to GHCR only on PR to main:**
   - Build multi-stage Docker image
   - Tag with commit SHA + PR number
   - Push to GitHub Container Registry
   - Use Buildx caching (gha cache) for faster subsequent builds

## Rationale

- **Fast feedback** — lint/build/test run on every push, catching issues early
- **Cost efficiency** — Docker builds are expensive; only run on PRs targeting main
- **Security** — images are built from PR code that has passed quality checks
- **Traceability** — images tagged with commit SHA for exact traceability

## Trade-offs

- Docker image is only built on PR, not on every push (acceptable — quality gates catch issues first)
- PRs from forks won't have GHCR push permissions (acceptable for personal project)
