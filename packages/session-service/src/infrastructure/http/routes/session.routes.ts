import { Router } from 'express';
import type { SessionController } from '../controllers/session.controller';

export function createSessionRoutes(controller: SessionController): Router {
  const router = Router();

  router.get('/sessions', controller.handleGetSession);
  router.post('/sessions/invalidate', controller.handleInvalidate);

  return router;
}
