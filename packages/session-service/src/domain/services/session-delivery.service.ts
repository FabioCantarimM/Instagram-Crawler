import type { SessionRepository } from '../repositories/session.repository';
import type { AccountRepository } from '../repositories/account.repository';
import type { SessionWithMeta } from '../entities/session';

const MAX_DELIVERIES_PER_MINUTE = 5;

export class SessionDeliveryService {
  constructor(
    private readonly sessionRepo: SessionRepository,
    private readonly accountRepo: AccountRepository,
  ) {}

  async getAvailableSession(): Promise<SessionWithMeta | null> {
    const activeIds = await this.sessionRepo.getActiveAccountIds();

    for (const accountId of activeIds) {
      const count = await this.sessionRepo.incrementDeliveryCount(accountId);
      if (count <= MAX_DELIVERIES_PER_MINUTE) {
        const session = await this.sessionRepo.get(accountId);
        if (session) {
          await this.accountRepo.updateLastUsed(accountId);
          return session;
        }
      }
    }

    return null;
  }
}
