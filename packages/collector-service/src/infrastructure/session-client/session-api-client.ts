import type { InstagramSession } from '@ig/shared';
import { env } from '../config/env';

interface SessionResponse {
  accountId: string;
  session: InstagramSession;
  expiresAt: string;
}

export class SessionApiClient {
  private readonly baseUrl: string;

  constructor() {
    this.baseUrl = env.SESSION_SERVICE_URL;
  }

  async getSession(): Promise<SessionResponse> {
    const response = await fetch(`${this.baseUrl}/sessions`);
    if (!response.ok) {
      throw new Error(`Failed to get session: ${response.status} ${response.statusText}`);
    }
    return response.json() as Promise<SessionResponse>;
  }

  async invalidateSession(sessionId: string, reason: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/sessions/invalidate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, reason }),
    });
    if (!response.ok) {
      throw new Error(`Failed to invalidate session: ${response.status}`);
    }
  }
}
