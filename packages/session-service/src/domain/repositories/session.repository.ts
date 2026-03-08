import type { SessionWithMeta } from '../entities/session';

export interface SessionRepository {
  get(accountId: string): Promise<SessionWithMeta | null>;
  set(session: SessionWithMeta): Promise<void>;
  delete(accountId: string): Promise<void>;
  getActiveAccountIds(): Promise<string[]>;
  incrementDeliveryCount(accountId: string): Promise<number>;
}
