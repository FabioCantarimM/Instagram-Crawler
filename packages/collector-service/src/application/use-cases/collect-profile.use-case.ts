import type { CollectionService } from '../../domain/services/collection.service';
import type { RequestSessionUseCase } from './request-session.use-case';
import type { CollectRequestDto } from '../dtos/collect-request.dto';
import type { CollectResponseDto } from '../dtos/collect-response.dto';

export class CollectProfileUseCase {
  constructor(
    private readonly collectionService: CollectionService,
    private readonly requestSession: RequestSessionUseCase,
  ) {}

  async execute(dto: CollectRequestDto): Promise<CollectResponseDto> {
    const session = await this.requestSession.execute();

    const posts = await this.collectionService.collectPosts(
      session,
      dto.targetProfile,
      dto.maxPosts,
      dto.delayMin,
      dto.delayMax,
    );

    return {
      targetProfile: dto.targetProfile,
      collectedAt: new Date().toISOString(),
      totalPosts: posts.length,
      posts,
    };
  }
}
