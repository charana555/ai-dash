import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { CreateAccountDto, UpdateAccountDto, CreateCategoryDto, CreateTransactionDto, ListTransactionsDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Finance')
@Controller('finance')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FinanceController {
  constructor(private financeService: FinanceService) {}

  // --- Accounts ---

  @Get('accounts')
  @ApiOperation({ summary: 'List all accounts' })
  listAccounts() {
    return this.financeService.listAccounts();
  }

  @Post('accounts')
  @ApiOperation({ summary: 'Create a new account' })
  createAccount(@Body() dto: CreateAccountDto) {
    return this.financeService.createAccount(dto);
  }

  @Put('accounts/:id')
  @ApiOperation({ summary: 'Update an account' })
  updateAccount(@Param('id') id: string, @Body() dto: UpdateAccountDto) {
    return this.financeService.updateAccount(id, dto);
  }

  @Delete('accounts/:id')
  @ApiOperation({ summary: 'Deactivate an account (soft delete)' })
  deleteAccount(@Param('id') id: string) {
    return this.financeService.deleteAccount(id);
  }

  // --- Categories ---

  @Get('categories')
  @ApiOperation({ summary: 'List categories (optionally filter by type)' })
  listCategories(@Query('type') type?: string) {
    return this.financeService.listCategories(type);
  }

  @Post('categories')
  @ApiOperation({ summary: 'Create a new category' })
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.financeService.createCategory(dto);
  }

  // --- Transactions ---

  @Get('transactions')
  @ApiOperation({ summary: 'List transactions with optional filters' })
  listTransactions(@Request() req: any, @Query() query: ListTransactionsDto) {
    return this.financeService.listTransactions(req.user.id, query);
  }

  @Post('transactions')
  @ApiOperation({ summary: 'Create a new transaction' })
  createTransaction(@Request() req: any, @Body() dto: CreateTransactionDto) {
    return this.financeService.createTransaction(req.user.id, dto);
  }

  @Delete('transactions/:id')
  @ApiOperation({ summary: 'Delete a transaction' })
  deleteTransaction(@Param('id') id: string) {
    return this.financeService.deleteTransaction(id);
  }

  // --- Summary ---

  @Get('summary')
  @ApiOperation({ summary: 'Get financial summary (income, expense, by category)' })
  getSummary(
    @Request() req: any,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.financeService.getSummary(req.user.id, from, to);
  }
}
