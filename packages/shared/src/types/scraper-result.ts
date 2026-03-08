import type { Post } from './post';

export interface ScraperResult {
  targetProfile: string;
  collectedAt: string;
  totalPosts: number;
  posts: Post[];
}
