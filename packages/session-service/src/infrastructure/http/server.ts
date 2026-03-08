import express from 'express';
import { env } from '../config/env';
import { getRedisClient } from '../redis/redis-client';
import { RedisSessionRepository } from '../redis/session.repository.impl';
import { PrismaAccountRepository } from '../database/account.repository.impl';
import { PuppeteerBrowserSessionService } from '../browser/browser-session.service';
import { SessionDeliveryService } from '../../domain/services/session-delivery.service';
import { GetSessionUseCase } from '../../application/use-cases/get-session.use-case';
import { CreateSessionUseCase } from '../../application/use-cases/create-session.use-case';
import { InvalidateCredentialsUseCase } from '../../application/use-cases/invalidate-credentials.use-case';
import { SessionController } from './controllers/session.controller';
import { createSessionRoutes } from './routes/session.routes';
import { logger } from '@ig/shared';

const app = express();
app.use(express.json());

// Infrastructure
const redis = getRedisClient();
const sessionRepo = new RedisSessionRepository(redis);
const accountRepo = new PrismaAccountRepository();
const browserService = new PuppeteerBrowserSessionService();

// Domain
const deliveryService = new SessionDeliveryService(sessionRepo, accountRepo);

// Use Cases
const getSession = new GetSessionUseCase(deliveryService);
const createSession = new CreateSessionUseCase(accountRepo, sessionRepo, browserService);
const invalidateCredentials = new InvalidateCredentialsUseCase(accountRepo, sessionRepo);

// Controller & Routes
const controller = new SessionController(getSession, createSession, invalidateCredentials);
app.use(createSessionRoutes(controller));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'session-service' });
});

app.listen(env.PORT, () => {
  logger.info(`Session service running on port ${env.PORT}`);
});

export { app };
