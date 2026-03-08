import type { AccountStatus } from '../enums/account-status';

export interface Account {
  id: string;
  username: string;
  password: string;
  status: AccountStatus;
  lastUsedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
