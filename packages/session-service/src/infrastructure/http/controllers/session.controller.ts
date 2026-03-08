import type { Request, Response } from 'express';
import type { GetSessionUseCase } from '../../../application/use-cases/get-session.use-case';
import type { CreateSessionUseCase } from '../../../application/use-cases/create-session.use-case';
import type { InvalidateCredentialsUseCase } from '../../../application/use-cases/invalidate-credentials.use-case';
import { InvalidateRequestSchema } from '../../../application/dtos/invalidate-request.dto';
import { logger } from '@ig/shared';

export class SessionController {
  constructor(
    private readonly getSession: GetSessionUseCase,
    private readonly createSession: CreateSessionUseCase,
    private readonly invalidateCredentials: InvalidateCredentialsUseCase,
  ) {}

  handleGetSession = async (_req: Request, res: Response): Promise<void> => {
    try {
      let result = await this.getSession.execute();

      if (!result) {
        result = await this.createSession.execute();
      }

      if (!result) {
        res.status(503).json({ error: 'No accounts available' });
        return;
      }

      res.json(result);
    } catch (error) {
      logger.error('Failed to get session', { error: String(error) });
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  handleInvalidate = async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = InvalidateRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.format() });
        return;
      }

      await this.invalidateCredentials.execute(parsed.data);
      res.json({ success: true });
    } catch (error) {
      logger.error('Failed to invalidate credentials', { error: String(error) });
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
