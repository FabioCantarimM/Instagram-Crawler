import type { SessionApiClient } from '../../infrastructure/session-client/session-api-client';
import { logger } from '@ig/shared';

export class ReportInvalidCredentialsUseCase {
  constructor(private readonly sessionClient: SessionApiClient) {}

  async execute(sessionId: string, reason: string): Promise<void> {
    await this.sessionClient.invalidateSession(sessionId, reason);
    logger.info('Reported invalid credentials', { sessionId, reason });
  }
}
