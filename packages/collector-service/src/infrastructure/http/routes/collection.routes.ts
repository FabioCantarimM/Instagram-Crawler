import { Router } from 'express';
import type { CollectionController } from '../controllers/collection.controller';

export function createCollectionRoutes(controller: CollectionController): Router {
  const router = Router();

  router.post('/collect', controller.handleCollect);

  return router;
}
