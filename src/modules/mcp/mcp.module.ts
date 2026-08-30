import { Module } from '@nestjs/common';
import { McpController } from './mcp.controller';
import { McpService } from './mcp.service';
import { WikiModule } from '../wiki/wiki.module';
import { FinanceModule } from '../finance/finance.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [WikiModule, FinanceModule, AuthModule],
  controllers: [McpController],
  providers: [McpService],
})
export class McpModule {}
