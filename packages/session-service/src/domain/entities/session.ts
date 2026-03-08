import type { InstagramSession } from '@ig/shared';

export interface SessionWithMeta {
  accountId: string;
  session: InstagramSession;
  createdAt: Date;
  expiresAt: Date;
}
