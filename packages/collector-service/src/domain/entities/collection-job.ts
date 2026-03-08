import type { JobStatus } from '../enums/job-status';

export interface CollectionJob {
  id: string;
  targetProfile: string;
  status: JobStatus;
  maxPosts: number;
  startedAt: Date | null;
  completedAt: Date | null;
  error: string | null;
}
