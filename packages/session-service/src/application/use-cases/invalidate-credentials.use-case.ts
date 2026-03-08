import type { AccountRepository } from '../../domain/repositories/account.repository';
import type { SessionRepository } from '../../domain/repositories/session.repository';
import { AccountStatus } from '../../domain/enums/account-status';
import type { InvalidateRequestDto } from '../dtos/invalidate-request.dto';
import { logger } from '@ig/shared';

export class InvalidateCredentialsUseCase {
  constructor(
    private readonly accountRepo: AccountRepository,
    private readonly sessionRepo: SessionRepository,
  ) {}

  async execute(dto: InvalidateRequestDto): Promise<void> {
    await this.accountRepo.updateStatus(dto.sessionId, AccountStatus.INVALID);
    await this.sessionRepo.delete(dto.sessionId);
    logger.info('Account invalidated', { accountId: dto.sessionId, reason: dto.reason });
  }
}
