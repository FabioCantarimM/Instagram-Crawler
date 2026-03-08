import type { AccountRepository } from '../../domain/repositories/account.repository';
import type { SessionRepository } from '../../domain/repositories/session.repository';
import type { SessionResponseDto } from '../dtos/session-response.dto';
import type { InstagramSession } from '@ig/shared';

export interface BrowserSessionService {
  createSession(username: string, password: string): Promise<InstagramSession>;
}

export class CreateSessionUseCase {
  constructor(
    private readonly accountRepo: AccountRepository,
    private readonly sessionRepo: SessionRepository,
    private readonly browserService: BrowserSessionService,
  ) {}

  async execute(): Promise<SessionResponseDto | null> {
    const account = await this.accountRepo.findAvailable();
    if (!account) return null;

    const session = await this.browserService.createSession(account.username, account.password);

    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.sessionRepo.set({
      accountId: account.id,
      session,
      createdAt: new Date(),
      expiresAt,
    });

    await this.accountRepo.updateLastUsed(account.id);

    return {
      accountId: account.id,
      session,
      expiresAt: expiresAt.toISOString(),
    };
  }
}
