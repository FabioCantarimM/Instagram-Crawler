import type { SessionApiClient } from '../../infrastructure/session-client/session-api-client';
import type { InstagramSession } from '@ig/shared';

export class RequestSessionUseCase {
  constructor(private readonly sessionClient: SessionApiClient) {}

  async execute(): Promise<InstagramSession> {
    const response = await this.sessionClient.getSession();
    return response.session;
  }
}
