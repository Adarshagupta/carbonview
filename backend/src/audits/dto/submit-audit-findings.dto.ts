import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsArray, ValidateNested, IsNumber, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export enum AuditDecision {
  APPROVED = 'APPROVED',
  APPROVED_WITH_CONDITIONS = 'APPROVED_WITH_CONDITIONS',
  REJECTED = 'REJECTED',
  REQUIRES_CORRECTIONS = 'REQUIRES_CORRECTIONS',
  ESCALATED = 'ESCALATED',
}

export enum FindingSeverity {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  INFORMATIONAL = 'INFORMATIONAL',
}

class AuditFindingDto {
  @ApiProperty({ description: 'Finding title', example: 'Missing Verification Document' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Detailed finding description' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Finding severity', enum: FindingSeverity })
  @IsEnum(FindingSeverity)
  severity: FindingSeverity;

  @ApiProperty({ description: 'Related audit criterion', example: 'Document Completeness' })
  @IsString()
  relatedCriterion: string;

  @ApiProperty({ description: 'Evidence/proof of finding', required: false })
  @IsOptional()
  @IsString()
  evidence?: string;

  @ApiProperty({ description: 'Recommended action', required: false })
  @IsOptional()
  @IsString()
  recommendedAction?: string;

  @ApiProperty({ description: 'Due date for correction', required: false })
  @IsOptional()
  correctionDueDate?: string;
}

class AuditCriterionResultDto {
  @ApiProperty({ description: 'Criterion name', example: 'Document Completeness' })
  @IsString()
  criterion: string;

  @ApiProperty({ description: 'Pass/fail result', example: true })
  @IsBoolean()
  passed: boolean;

  @ApiProperty({ description: 'Score (0-10)', example: 8.5 })
  @IsNumber()
  score: number;

  @ApiProperty({ description: 'Auditor comments', required: false })
  @IsOptional()
  @IsString()
  comments?: string;
}

export class SubmitAuditFindingsDto {
  @ApiProperty({ description: 'Overall audit decision', enum: AuditDecision })
  @IsEnum(AuditDecision)
  decision: AuditDecision;

  @ApiProperty({ description: 'Overall audit score (0-100)', example: 85.5 })
  @IsNumber()
  overallScore: number;

  @ApiProperty({ description: 'Executive summary of audit', example: 'Project meets all major requirements with minor documentation gaps' })
  @IsString()
  executiveSummary: string;

  @ApiProperty({ description: 'Detailed audit findings', type: [AuditFindingDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AuditFindingDto)
  findings: AuditFindingDto[];

  @ApiProperty({ description: 'Criterion-by-criterion results', type: [AuditCriterionResultDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AuditCriterionResultDto)
  criterionResults: AuditCriterionResultDto[];

  @ApiProperty({ description: 'Conditions for approval (if applicable)', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  approvalConditions?: string[];

  @ApiProperty({ description: 'Required corrections (if applicable)', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requiredCorrections?: string[];

  @ApiProperty({ description: 'Recommendations for improvement', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  recommendations?: string[];

  @ApiProperty({ description: 'Additional auditor notes', required: false })
  @IsOptional()
  @IsString()
  additionalNotes?: string;

  @ApiProperty({ description: 'Supporting documents/evidence', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  supportingDocuments?: string[];
}
