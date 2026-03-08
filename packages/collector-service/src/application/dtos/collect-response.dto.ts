import type { Post } from '@ig/shared';

export interface CollectResponseDto {
  targetProfile: string;
  collectedAt: string;
  totalPosts: number;
  posts: Post[];
}
