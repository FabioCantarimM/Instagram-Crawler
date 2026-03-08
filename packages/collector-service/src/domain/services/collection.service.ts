import type { InstagramSession } from '@ig/shared';
import { fetchProfilePosts, randomDelay, logger } from '@ig/shared';
import type { Post } from '@ig/shared';

export class CollectionService {
  async collectPosts(
    session: InstagramSession,
    targetProfile: string,
    maxPosts: number,
    delayMin: number,
    delayMax: number,
  ): Promise<Post[]> {
    const allPosts: Post[] = [];
    let endCursor: string | undefined;
    let hasNextPage = true;

    logger.info('Starting collection', { targetProfile, maxPosts });

    while (hasNextPage && allPosts.length < maxPosts) {
      const result = await fetchProfilePosts(session, targetProfile, 12, endCursor);
      allPosts.push(...result.posts);
      hasNextPage = result.hasNextPage;
      endCursor = result.endCursor;

      if (hasNextPage && allPosts.length < maxPosts) {
        await randomDelay(delayMin, delayMax);
      }
    }

    logger.info('Collection completed', { targetProfile, totalPosts: allPosts.length });
    return allPosts.slice(0, maxPosts);
  }
}
