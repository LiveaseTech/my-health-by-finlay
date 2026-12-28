import { Body, Controller, Get, Module, Post, Query } from '@nestjs/common';
import { RecordCategory } from '@prisma/client';
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { AuditService } from '../audit/audit.service';
import { TempDisabledPendingPersistence } from '../auth/auth.decorators';

export class CreateRecordMetadataDto {
  @IsEnum(RecordCategory)
  category!: RecordCategory;

  @IsString()
  @MinLength(2)
  @MaxLength(160)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  fileName?: string;
}

export interface HealthRecordMetadataSummary {
  id: string;
  category: RecordCategory;
  title: string;
  vaultObjectKey: string;
  encryptionAlgorithm: 'AES-256-GCM-KMS';
  issuedAt: string;
}

@Controller('records')
export class RecordsController {
  private readonly recordsStore: HealthRecordMetadataSummary[] = [];

  constructor(private readonly auditService: AuditService) {}

  @Get()
  @TempDisabledPendingPersistence()
  listRecords(@Query('category') category?: RecordCategory) {
    this.auditService.recordEvent({
      action: 'HEALTH_RECORD_METADATA_LISTED',
      resourceType: 'HealthRecordMetadata',
      resourceId: category ?? 'ALL',
    });

    const filtered = category
      ? this.recordsStore.filter((item) => item.category === category)
      : this.recordsStore;

    return {
      count: filtered.length,
      vaultPolicy:
        'Only encrypted object storage keys and categories are stored in metadata; raw PHI documents never enter unencrypted DB columns or logs.',
      records: filtered,
    };
  }

  @Post('upload-intent')
  @TempDisabledPendingPersistence()
  createEncryptedUploadIntent(@Body() body: CreateRecordMetadataDto) {
    const id = `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const record: HealthRecordMetadataSummary = {
      id,
      category: body.category,
      title: body.title.trim(),
      vaultObjectKey: `vault/encrypted/${body.category.toLowerCase()}/${id}.enc`,
      encryptionAlgorithm: 'AES-256-GCM-KMS',
      issuedAt: new Date().toISOString(),
    };
    this.recordsStore.unshift(record);

    this.auditService.recordEvent({
      action: 'HEALTH_RECORD_UPLOAD_INTENT_CREATED',
      resourceType: 'HealthRecordMetadata',
      resourceId: id,
      metadata: {
        category: body.category,
      },
    });

    return {
      staged: true,
      record,
      preSignedUploadReady: Boolean(process.env.VAULT_S3_BUCKET),
    };
  }
}

@Module({
  controllers: [RecordsController],
})
export class RecordsModule {}
