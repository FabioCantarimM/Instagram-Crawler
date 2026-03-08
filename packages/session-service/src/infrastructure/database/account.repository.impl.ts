import { PrismaClient } from '@prisma/client';
import type { AccountRepository } from '../../domain/repositories/account.repository';
import type { Account } from '../../domain/entities/account';
import type { AccountStatus } from '../../domain/enums/account-status';

const prisma = new PrismaClient();

export class PrismaAccountRepository implements AccountRepository {
  async findById(id: string): Promise<Account | null> {
    const account = await prisma.account.findUnique({ where: { id } });
    return account as Account | null;
  }

  async findAvailable(): Promise<Account | null> {
    const account = await prisma.account.findFirst({
      where: { status: 'ACTIVE' },
      orderBy: { lastUsedAt: 'asc' },
    });
    return account as Account | null;
  }

  async updateStatus(id: string, status: AccountStatus): Promise<void> {
    await prisma.account.update({
      where: { id },
      data: { status },
    });
  }

  async updateLastUsed(id: string): Promise<void> {
    await prisma.account.update({
      where: { id },
      data: { lastUsedAt: new Date() },
    });
  }
}
