import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsNumber, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export enum CertificateType {
  PROJECT_VALIDATION = 'PROJECT_VALIDATION',
  CREDIT_ISSUANCE = 'CREDIT_ISSUANCE',
  TOKENIZATION = 'TOKENIZATION',
  RETIREMENT = 'RETIREMENT',
  EMISSIONS_VERIFICATION = 'EMISSIONS_VERIFICATION',
  COMPLIANCE = 'COMPLIANCE',
  AUDIT_COMPLETION = 'AUDIT_COMPLETION',
}

export enum CertificateStatus {
  DRAFT = 'DRAFT',
  ISSUED = 'ISSUED',
  VERIFIED = 'VERIFIED',
  REVOKED = 'REVOKED',
  EXPIRED = 'EXPIRED',
}

class CertificateDataDto {
  @ApiProperty({ description: 'Data field name', example: 'projectName' })
  @IsString()
  field: string;

  @ApiProperty({ description: 'Data field value', example: 'Solar Farm Project Alpha' })
  value: any;

  @ApiProperty({ description: 'Field display label', example: 'Project Name' })
  @IsString()
  label: string;

  @ApiProperty({ description: 'Field verification status', required: false })
  @IsOptional()
  verified?: boolean;
}

export class CreateCertificateDto {
  @ApiProperty({ description: 'Certificate type', enum: CertificateType })
  @IsEnum(CertificateType)
  certificateType: CertificateType;

  @ApiProperty({ description: 'Certificate title', example: 'Carbon Credit Retirement Certificate' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Entity ID this certificate is for', example: 'ret_abc123' })
  @IsString()
  entityId: string;

  @ApiProperty({ description: 'Entity type', example: 'RETIREMENT_REQUEST' })
  @IsString()
  entityType: string;

  @ApiProperty({ description: 'Recipient/holder of the certificate', example: 'company-uuid' })
  @IsString()
  recipientId: string;

  @ApiProperty({ description: 'Recipient name for display', example: 'Green Energy Corp' })
  @IsString()
  recipientName: string;

  @ApiProperty({ description: 'Credits/units covered by certificate', example: 1000 })
  @IsNumber()
  creditsAmount: number;

  @ApiProperty({ description: 'Certificate validity period in days', example: 365 })
  @IsNumber()
  validityPeriodDays: number;

  @ApiProperty({ description: 'Certificate data fields', type: [CertificateDataDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CertificateDataDto)
  certificateData: CertificateDataDto[];

  @ApiProperty({ description: 'Registry reference (if applicable)', required: false })
  @IsOptional()
  @IsString()
  registryReference?: string;

  @ApiProperty({ description: 'Blockchain transaction hash', required: false })
  @IsOptional()
  @IsString()
  blockchainTxHash?: string;

  @ApiProperty({ description: 'Issuing authority', example: 'Carbon Credit Marketplace Platform' })
  @IsString()
  issuingAuthority: string;

  @ApiProperty({ description: 'Authorized signatory', example: 'Chief Verification Officer' })
  @IsString()
  authorizedSignatory: string;

  @ApiProperty({ description: 'Additional metadata', required: false })
  @IsOptional()
  metadata?: any;
}
