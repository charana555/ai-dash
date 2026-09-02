import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import {
  CreateAccountDto,
  UpdateAccountDto,
  CreateCategoryDto,
  CreateTransactionDto,
  ListTransactionsDto,
} from './dto';

@Injectable()
export class FinanceService {
  constructor(private prisma: PrismaService) {}

  // --- Accounts ---

  async createAccount(dto: CreateAccountDto) {
    return this.prisma.account.create({ data: dto });
  }

  async listAccounts() {
    return this.prisma.account.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  async updateAccount(id: string, dto: UpdateAccountDto) {
    return this.prisma.account.update({ where: { id }, data: dto });
  }

  async deleteAccount(id: string) {
    return this.prisma.account.update({ where: { id }, data: { isActive: false } });
  }

  // --- Categories ---

  async createCategory(dto: CreateCategoryDto) {
    return this.prisma.category.create({ data: dto });
  }

  async listCategories(type?: string) {
    const where: Prisma.CategoryWhereInput = {};
    if (type) where.type = type as any;
    return this.prisma.category.findMany({ where, orderBy: { name: 'asc' } });
  }

  // --- Transactions ---

  async createTransaction(userId: string, dto: CreateTransactionDto) {
    const [transaction] = await this.prisma.$transaction([
      this.prisma.transaction.create({
        data: { ...dto, userId },
      }),
      // Update account balance
      this.prisma.account.update({
        where: { id: dto.accountId },
        data: {
          balance:
            dto.type === 'INCOME'
              ? { increment: dto.amount }
              : dto.type === 'EXPENSE'
                ? { decrement: dto.amount }
                : undefined,
        },
      }),
    ]);
    return transaction;
  }

  async listTransactions(userId: string, query: ListTransactionsDto) {
    const where: Prisma.TransactionWhereInput = { userId };

    if (query.from || query.to) {
      where.date = {};
      if (query.from) where.date.gte = new Date(query.from);
      if (query.to) where.date.lte = new Date(query.to);
    }
    if (query.accountId) where.accountId = query.accountId;
    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.type) where.type = query.type as any;

    return this.prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      include: {
        account: { select: { id: true, name: true } },
        category: { select: { id: true, name: true } },
      },
      take: query.limit ?? 100,
    });
  }

  async getSummary(userId: string, from?: string, to?: string) {
    const where: Prisma.TransactionWhereInput = { userId };
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }

    const [income, expense, byCategory] = await Promise.all([
      this.prisma.transaction.aggregate({
        where: { ...where, type: 'INCOME' },
        _sum: { amount: true },
      }),
      this.prisma.transaction.aggregate({
        where: { ...where, type: 'EXPENSE' },
        _sum: { amount: true },
      }),
      this.prisma.transaction.groupBy({
        by: ['categoryId'],
        where: { ...where, type: 'EXPENSE' },
        _sum: { amount: true },
      }),
    ]);

    const categories = await this.prisma.category.findMany({
      where: { id: { in: byCategory.map((g) => g.categoryId).filter(Boolean) as string[] } },
      select: { id: true, name: true },
    });

    return {
      totalIncome: income._sum.amount ?? new Prisma.Decimal(0),
      totalExpense: expense._sum.amount ?? new Prisma.Decimal(0),
      net: (income._sum.amount ?? new Prisma.Decimal(0)).minus(expense._sum.amount ?? new Prisma.Decimal(0)),
      byCategory: byCategory.map((g) => ({
        categoryId: g.categoryId,
        categoryName: categories.find((c) => c.id === g.categoryId)?.name ?? 'Uncategorized',
        total: g._sum.amount ?? 0,
      })),
    };
  }

  async deleteTransaction(id: string) {
    const tx = await this.prisma.transaction.findUnique({ where: { id } });
    if (!tx) throw new NotFoundException('Transaction not found');

    // Reverse the account balance change
    await this.prisma.$transaction([
      this.prisma.account.update({
        where: { id: tx.accountId },
        data: {
          balance:
            tx.type === 'INCOME'
              ? { decrement: tx.amount }
              : tx.type === 'EXPENSE'
                ? { increment: tx.amount }
                : undefined,
        },
      }),
      this.prisma.transaction.delete({ where: { id } }),
    ]);
  }
}
