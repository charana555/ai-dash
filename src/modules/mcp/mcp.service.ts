import { Injectable, NotFoundException } from '@nestjs/common';
import { WikiService } from '../wiki/wiki.service';
import { FinanceService } from '../finance/finance.service';

/**
 * MCP (Model Context Protocol) Service
 *
 * This service exposes ai-dash capabilities as structured tools that AI agents
 * can call. Each method corresponds to an MCP tool with a defined input schema.
 *
 * Authentication: AI agents authenticate via API key (x-api-key header).
 * The API key is created through the auth endpoints and maps to a user account.
 *
 * MCP Tool Registry:
 *   - wiki.list          → List all wiki pages
 *   - wiki.get           → Get a wiki page by slug
 *   - wiki.search        → Search wiki pages by title/content
 *   - wiki.create        → Create a new wiki page
 *   - wiki.update        → Update an existing wiki page
 *   - finance.summary    → Get financial summary
 *   - finance.transactions → List transactions with filters
 *   - finance.accounts   → List all accounts
 *   - finance.create_transaction → Create a new transaction
 */

export interface McpTool {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
}

@Injectable()
export class McpService {
  constructor(
    private wikiService: WikiService,
    private financeService: FinanceService,
  ) {}

  /** Returns the list of available MCP tools and their schemas */
  getTools(): McpTool[] {
    return [
      {
        name: 'wiki.list',
        description: 'List all wiki pages, optionally filtered by parent or tag',
        inputSchema: {
          type: 'object',
          properties: {
            parentId: { type: 'string', description: 'Filter by parent page ID' },
            tag: { type: 'string', description: 'Filter by tag' },
          },
        },
      },
      {
        name: 'wiki.get',
        description: 'Get a wiki page by its slug',
        inputSchema: {
          type: 'object',
          properties: {
            slug: { type: 'string', description: 'The slug of the wiki page' },
          },
          required: ['slug'],
        },
      },
      {
        name: 'wiki.create',
        description: 'Create a new wiki page',
        inputSchema: {
          type: 'object',
          properties: {
            slug: { type: 'string' },
            title: { type: 'string' },
            content: { type: 'string', description: 'Markdown content' },
            tags: { type: 'array', items: { type: 'string' } },
          },
          required: ['slug', 'title', 'content'],
        },
      },
      {
        name: 'wiki.update',
        description: 'Update an existing wiki page',
        inputSchema: {
          type: 'object',
          properties: {
            slug: { type: 'string' },
            title: { type: 'string' },
            content: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
          },
          required: ['slug'],
        },
      },
      {
        name: 'finance.summary',
        description: 'Get financial summary: total income, expense, net, breakdown by category',
        inputSchema: {
          type: 'object',
          properties: {
            from: { type: 'string', description: 'Start date (ISO 8601)' },
            to: { type: 'string', description: 'End date (ISO 8601)' },
          },
        },
      },
      {
        name: 'finance.transactions',
        description: 'List transactions with optional filters',
        inputSchema: {
          type: 'object',
          properties: {
            from: { type: 'string', description: 'Start date (ISO 8601)' },
            to: { type: 'string', description: 'End date (ISO 8601)' },
            type: { type: 'string', enum: ['INCOME', 'EXPENSE', 'TRANSFER'] },
            limit: { type: 'number' },
          },
        },
      },
      {
        name: 'finance.accounts',
        description: 'List all active accounts with balances',
        inputSchema: { type: 'object', properties: {} },
      },
      {
        name: 'finance.create_transaction',
        description: 'Create a new financial transaction',
        inputSchema: {
          type: 'object',
          properties: {
            amount: { type: 'number' },
            type: { type: 'string', enum: ['INCOME', 'EXPENSE', 'TRANSFER'] },
            description: { type: 'string' },
            accountId: { type: 'string' },
            categoryId: { type: 'string' },
            date: { type: 'string', description: 'ISO 8601 date' },
          },
          required: ['amount', 'type', 'description', 'accountId'],
        },
      },
    ];
  }

  /** Execute a tool by name with the given arguments */
  async executeTool(toolName: string, args: Record<string, any>, userId: string): Promise<any> {
    switch (toolName) {
      case 'wiki.list':
        return this.wikiService.findAll(args);

      case 'wiki.get':
        return this.wikiService.findBySlug(args.slug);

      case 'wiki.create':
        return this.wikiService.create(userId, args as any);

      case 'wiki.update':
        return this.wikiService.update(args.slug, args as any);

      case 'finance.summary':
        return this.financeService.getSummary(userId, args.from, args.to);

      case 'finance.transactions':
        return this.financeService.listTransactions(userId, args);

      case 'finance.accounts':
        return this.financeService.listAccounts();

      case 'finance.create_transaction':
        return this.financeService.createTransaction(userId, args as any);

      default:
        throw new NotFoundException(`Unknown MCP tool: ${toolName}`);
    }
  }
}
