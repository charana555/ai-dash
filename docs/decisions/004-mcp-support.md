# ADR-004: MCP Support for AI Agent Integration

**Date:** 2026-08-30
**Status:** Accepted

## Context

ai-dash is intended as a control center that AI agents (like Hermes) should be able to interact
with programmatically. We needed a way for agents to call structured tools rather than scraping
the web UI.

## Decision

Implement a **custom MCP (Model Context Protocol) interface** within the NestJS backend.

## Design

- **McpModule** lives inside the backend, sharing services with REST modules
- **McpService** maintains a tool registry: each tool has a name, description, and JSON Schema input
- **McpController** exposes two endpoints:
  - `GET /api/mcp/tools` — list available tools and their schemas
  - `POST /api/mcp/execute` — execute a tool by name with arguments
- **Authentication**: API key via `x-api-key` header (separate from JWT user auth)
- API keys are created through `/api/auth/api-keys` and hashed with bcrypt

## Available MCP Tools

| Tool | Description |
|------|-------------|
| `wiki.list` | List all wiki pages (filter by parent/tag) |
| `wiki.get` | Get a wiki page by slug |
| `wiki.create` | Create a new wiki page |
| `wiki.update` | Update an existing wiki page |
| `finance.summary` | Get financial summary |
| `finance.transactions` | List transactions with filters |
| `finance.accounts` | List all accounts |
| `finance.create_transaction` | Create a new transaction |

## Rationale

- **Structured access** — agents call typed tools, not scrape HTML
- **Shared business logic** — MCP tools delegate to the same services as REST, no duplication
- **Separate auth** — API keys don't expire like JWTs, ideal for long-running agents
- **Extensible** — adding a new MCP tool = adding a case to the switch statement + tool metadata

## Future Enhancements

- Standard MCP protocol transport (JSON-RPC over stdio/SSE)
- Streaming responses for long-running operations
- Per-tool permission scoping on API keys
