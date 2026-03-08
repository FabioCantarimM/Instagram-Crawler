import type { BrowserSessionService } from '../../application/use-cases/create-session.use-case';
import type { InstagramSession } from '@ig/shared';
import { logger } from '@ig/shared';

export class PuppeteerBrowserSessionService implements BrowserSessionService {
  async createSession(username: string, password: string): Promise<InstagramSession> {
    logger.info('Creating browser session', { username });
    // TODO: Implement Puppeteer login flow
    // This will be migrated from the existing browser.ts code
    throw new Error(`Browser session creation not yet implemented for ${username}:${password}`);
  }
}
