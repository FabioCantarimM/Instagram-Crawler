import express from 'express';
import { env } from '../config/env';
import { SessionApiClient } from '../session-client/session-api-client';
import { CollectionService } from '../../domain/services/collection.service';
import { RequestSessionUseCase } from '../../application/use-cases/request-session.use-case';
import { CollectProfileUseCase } from '../../application/use-cases/collect-profile.use-case';
import { CollectionController } from './controllers/collection.controller';
import { createCollectionRoutes } from './routes/collection.routes';
import { logger } from '@ig/shared';

const app = express();
app.use(express.json());

// Infrastructure
const sessionClient = new SessionApiClient();

// Domain
const collectionService = new CollectionService();

// Use Cases
const requestSession = new RequestSessionUseCase(sessionClient);
const collectProfile = new CollectProfileUseCase(collectionService, requestSession);

// Controller & Routes
const controller = new CollectionController(collectProfile);
app.use(createCollectionRoutes(controller));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'collector-service' });
});

app.listen(env.PORT, () => {
  logger.info(`Collector service running on port ${env.PORT}`);
});

export { app };
