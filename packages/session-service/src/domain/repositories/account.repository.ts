import type { Account } from '../entities/account';
import type { AccountStatus } from '../enums/account-status';

export interface AccountRepository {
  findById(id: string): Promise<Account | null>;
  findAvailable(): Promise<Account | null>;
  updateStatus(id: string, status: AccountStatus): Promise<void>;
  updateLastUsed(id: string): Promise<void>;
}
