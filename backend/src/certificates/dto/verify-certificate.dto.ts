import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class VerifyCertificateDto {
  @ApiProperty({ description: 'Certificate number or hash for verification', example: 'CERT-2024-001234' })
  @IsString()
  certificateIdentifier: string;

  @ApiProperty({ description: 'Additional verification context', required: false })
  @IsOptional()
  @IsString()
  verificationContext?: string;
}

export class UpdateCertificateStatusDto {
  @ApiProperty({ description: 'New certificate status', enum: ['ISSUED', 'VERIFIED', 'REVOKED', 'EXPIRED'] })
  @IsString()
  status: 'ISSUED' | 'VERIFIED' | 'REVOKED' | 'EXPIRED';

  @ApiProperty({ description: 'Reason for status change', required: false })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiProperty({ description: 'Updated by user ID', example: 'admin-uuid' })
  @IsString()
  updatedBy: string;
}
