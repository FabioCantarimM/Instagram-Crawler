import type { SessionRepository } from '../../domain/repositories/session.repository';
import type { SessionWithMeta } from '../../domain/entities/session';
import type Redis from 'ioredis';

const SESSION_TTL = 3600; // 1 hour
const DELIVERY_COUNT_TTL = 60; // 60 seconds

export class RedisSessionRepository implements SessionRepository {
  constructor(private readonly redis: Redis) {}

  async get(accountId: string): Promise<SessionWithMeta | null> {
    const data = await this.redis.hgetall(`ig:session:${accountId}`);
    if (!data || !data.session) return null;

    return {
      accountId,
      session: JSON.parse(data.session),
      createdAt: new Date(data.createdAt),
      expiresAt: new Date(data.expiresAt),
    };
  }

  async set(session: SessionWithMeta): Promise<void> {
    const key = `ig:session:${session.accountId}`;
    await this.redis.hset(key, {
      session: JSON.stringify(session.session),
      createdAt: session.createdAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
    });
    await this.redis.expire(key, SESSION_TTL);
    await this.redis.sadd('ig:sessions:active', session.accountId);
  }

  async delete(accountId: string): Promise<void> {
    await this.redis.del(`ig:session:${accountId}`);
    await this.redis.srem('ig:sessions:active', accountId);
  }

  async getActiveAccountIds(): Promise<string[]> {
    return this.redis.smembers('ig:sessions:active');
  }

  async incrementDeliveryCount(accountId: string): Promise<number> {
    const key = `ig:delivery-count:${accountId}`;
    const count = await this.redis.incr(key);
    if (count === 1) {
      await this.redis.expire(key, DELIVERY_COUNT_TTL);
    }
    return count;
  }
}
