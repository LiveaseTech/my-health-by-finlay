import { Body, Controller, Get, Module, Post } from '@nestjs/common';
import { IsBoolean, IsString, MaxLength, MinLength } from 'class-validator';
import { AuditService } from '../audit/audit.service';
import { TempDisabledPendingPersistence } from '../auth/auth.decorators';

export class CreateFamilyMemberDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  displayName!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  relationship!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode!: string;

  @IsBoolean()
  carerCanApproveRefills!: boolean;
}

export interface FamilyMemberSummary {
  id: string;
  displayName: string;
  relationship: string;
  countryCode: string;
  carerCanApproveRefills: boolean;
  createdAt: string;
}

@Controller('family')
export class FamilyController {
  private readonly membersStore: FamilyMemberSummary[] = [];

  constructor(private readonly auditService: AuditService) {}

  @Get()
  @TempDisabledPendingPersistence()
  listFamilyMembers() {
    this.auditService.recordEvent({
      action: 'FAMILY_MEMBERS_LISTED',
      resourceType: 'FamilyMember',
    });
    return {
      count: this.membersStore.length,
      members: this.membersStore,
    };
  }

  @Post()
  @TempDisabledPendingPersistence()
  addFamilyMember(@Body() body: CreateFamilyMemberDto) {
    const member: FamilyMemberSummary = {
      id: `fam-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      displayName: body.displayName.trim(),
      relationship: body.relationship.trim(),
      countryCode: body.countryCode.trim().toUpperCase(),
      carerCanApproveRefills: body.carerCanApproveRefills,
      createdAt: new Date().toISOString(),
    };
    this.membersStore.unshift(member);

    this.auditService.recordEvent({
      action: 'FAMILY_MEMBER_LINKED',
      resourceType: 'FamilyMember',
      resourceId: member.id,
      metadata: {
        carerCanApproveRefills: member.carerCanApproveRefills,
      },
    });

    return { member };
  }
}

@Module({
  controllers: [FamilyController],
})
export class FamilyModule {}
