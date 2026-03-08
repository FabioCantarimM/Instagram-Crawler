import type { SessionDeliveryService } from '../../domain/services/session-delivery.service';
import type { SessionResponseDto } from '../dtos/session-response.dto';

export class GetSessionUseCase {
  constructor(private readonly deliveryService: SessionDeliveryService) {}

  async execute(): Promise<SessionResponseDto | null> {
    const session = await this.deliveryService.getAvailableSession();
    if (!session) return null;

    return {
      accountId: session.accountId,
      session: session.session,
      expiresAt: session.expiresAt.toISOString(),
    };
  }
}
