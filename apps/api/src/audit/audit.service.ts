import { Injectable, Logger } from '@nestjs/common';

export interface AuditEntry {
  actorUserId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  metadata?: Record<string, string | number | boolean>;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  /**
   * Records auditable access events without logging sensitive PHI or identity documents.
   */
  recordEvent(entry: AuditEntry): void {
    this.logger.log(
      JSON.stringify({
        event: 'AUDIT_LOG',
        actorUserId: entry.actorUserId ?? 'anonymous',
        action: entry.action,
        resourceType: entry.resourceType,
        resourceId: entry.resourceId ?? null,
        timestamp: new Date().toISOString(),
      }),
    );
  }
}
