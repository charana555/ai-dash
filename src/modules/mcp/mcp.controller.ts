import { Controller, Get, Post, Body, UseGuards, Request, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiSecurity } from '@nestjs/swagger';
import { McpService } from './mcp.service';
import { ApiKeyAuthGuard } from '../auth/guards/api-key-auth.guard';

@ApiTags('MCP')
@Controller('mcp')
@ApiSecurity('api-key')
@UseGuards(ApiKeyAuthGuard)
export class McpController {
  constructor(private mcpService: McpService) {}

  @Get('tools')
  @ApiOperation({ summary: 'List all available MCP tools and their input schemas' })
  listTools() {
    return { tools: this.mcpService.getTools() };
  }

  @Post('execute')
  @ApiOperation({ summary: 'Execute an MCP tool by name' })
  executeTool(
    @Request() req: any,
    @Body() body: { tool: string; args: Record<string, any> },
  ) {
    return this.mcpService.executeTool(body.tool, body.args ?? {}, req.user.id);
  }
}
