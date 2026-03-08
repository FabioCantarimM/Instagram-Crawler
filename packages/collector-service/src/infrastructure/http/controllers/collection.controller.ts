import type { Request, Response } from 'express';
import type { CollectProfileUseCase } from '../../../application/use-cases/collect-profile.use-case';
import { CollectRequestSchema } from '../../../application/dtos/collect-request.dto';
import { logger } from '@ig/shared';

export class CollectionController {
  constructor(private readonly collectProfile: CollectProfileUseCase) {}

  handleCollect = async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = CollectRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.format() });
        return;
      }

      const result = await this.collectProfile.execute(parsed.data);
      res.json(result);
    } catch (error) {
      logger.error('Collection failed', { error: String(error) });
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
