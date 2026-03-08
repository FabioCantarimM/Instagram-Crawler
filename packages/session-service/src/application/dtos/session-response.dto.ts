import type { InstagramSession } from '@ig/shared';

export interface SessionResponseDto {
  accountId: string;
  session: InstagramSession;
  expiresAt: string;
}
