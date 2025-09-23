import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsArray, ValidateNested, IsDateString, IsNumber, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export enum AuditType {
  PROJECT_VALIDATION = 'PROJECT_VALIDATION',
  EMISSIONS_VERIFICATION = 'EMISSIONS_VERIFICATION',
  RETIREMENT_REVIEW = 'RETIREMENT_REVIEW',
  TOKENIZATION_AUDIT = 'TOKENIZATION_AUDIT',
  COMPLIANCE_AUDIT = 'COMPLIANCE_AUDIT',
  FINANCIAL_AUDIT = 'FINANCIAL_AUDIT',
}

export enum AuditPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

class AuditCriteriaDto {
  @ApiProperty({ description: 'Audit criterion name', example: 'Document Completeness' })
  @IsString()
  criterion: string;

  @ApiProperty({ description: 'Criterion description', example: 'All required documents are present and valid' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Weight/importance (1-10)', example: 8 })
  @IsNumber()
  weight: number;

  @ApiProperty({ description: 'Pass/fail requirement', example: true })
  @IsBoolean()
  required: boolean;
}

export class CreateAuditDto {
  @ApiProperty({ description: 'Audit type', enum: AuditType })
  @IsEnum(AuditType)
  auditType: AuditType;

  @ApiProperty({ description: 'Entity being audited (project, report, etc.)', example: 'proj_abc123' })
  @IsString()
  entityId: string;

  @ApiProperty({ description: 'Entity type', example: 'PROJECT' })
  @IsString()
  entityType: string;

  @ApiProperty({ description: 'Audit title', example: 'Solar Farm Project Validation' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Detailed audit description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Audit priority', enum: AuditPriority })
  @IsEnum(AuditPriority)
  priority: AuditPriority;

  @ApiProperty({ description: 'Requested completion date', example: '2024-12-31' })
  @IsDateString()
  requestedCompletionDate: string;

  @ApiProperty({ description: 'Audit criteria/checklist', type: [AuditCriteriaDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AuditCriteriaDto)
  auditCriteria: AuditCriteriaDto[];

  @ApiProperty({ description: 'Special instructions for auditor', required: false })
  @IsOptional()
  @IsString()
  specialInstructions?: string;

  @ApiProperty({ description: 'Additional metadata', required: false })
  @IsOptional()
  metadata?: any;
}
