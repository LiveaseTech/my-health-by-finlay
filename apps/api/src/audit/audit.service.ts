import { Injectable, Logger, Optional } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface AuditEntry {
  actorUserId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface RecordedAuditLog {
  id: string;
  actorUserId: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  metadata?: Record<string, string | number | boolean>;
  timestamp: string;
}

const MAX_RECENT_LOGS = 200;

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);
  private readonly recentLogs: RecordedAuditLog[] = [];

  constructor(@Optional() private readonly prisma?: PrismaService) {}

  /**
   * Records auditable access events without logging sensitive PHI or identity documents.
   */
  recordEvent(entry: AuditEntry): RecordedAuditLog {
    const record: RecordedAuditLog = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      actorUserId: entry.actorUserId ?? 'system',
      action: entry.action,
      resourceType: entry.resourceType,
      resourceId: entry.resourceId ?? null,
      metadata: entry.metadata,
      timestamp: new Date().toISOString(),
    };

    this.recentLogs.unshift(record);
    if (this.recentLogs.length > MAX_RECENT_LOGS) {
      this.recentLogs.pop();
    }

    this.logger.log(
      JSON.stringify({
        event: 'AUDIT_LOG',
        actorUserId: record.actorUserId,
        action: record.action,
        resourceType: record.resourceType,
        resourceId: record.resourceId,
        timestamp: record.timestamp,
      }),
    );

    if (this.prisma && process.env.DATABASE_URL) {
      void this.prisma.auditRecord
        .create({
          data: {
            actorUserId: entry.actorUserId,
            action: entry.action,
            resourceType: entry.resourceType,
            resourceId: entry.resourceId,
            metadataJson: entry.metadata,
          },
        })
        .catch((err: unknown) => {
          this.logger.warn(
            `Skipped DB audit persistence: ${err instanceof Error ? err.message : 'unknown error'}`,
          );
        });
    }

    return record;
  }

  async listRecentEvents(limit = 50): Promise<RecordedAuditLog[]> {
    const boundedLimit = Math.min(Math.max(limit, 1), MAX_RECENT_LOGS);
    if (this.prisma && process.env.DATABASE_URL) {
      try {
        const rows = await this.prisma.auditRecord.findMany({
          orderBy: { createdAt: 'desc' },
          take: boundedLimit,
        });
        return rows.map((row) => ({
          id: row.id,
          actorUserId: row.actorUserId ?? 'system',
          action: row.action,
          resourceType: row.resourceType,
          resourceId: row.resourceId,
          timestamp: row.createdAt.toISOString(),
        }));
      } catch {
        // Fallback cleanly to in-memory ring buffer if DB table is not migrated yet
      }
    }

    return this.recentLogs.slice(0, boundedLimit);
  }
}
