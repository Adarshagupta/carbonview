import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum } from 'class-validator';
import { VerificationStatus, VerificationLevel } from '../../types';

export class UpdateUserDto {
  @ApiProperty({
    description: 'Wallet address',
    required: false,
    example: '0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1',
  })
  @IsOptional()
  @IsString()
  walletAddress?: string;

  @ApiProperty({
    description: 'Verification status',
    enum: VerificationStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(VerificationStatus)
  verificationStatus?: VerificationStatus;

  @ApiProperty({
    description: 'Verification level',
    enum: VerificationLevel,
    required: false,
  })
  @IsOptional()
  @IsEnum(VerificationLevel)
  verificationLevel?: VerificationLevel;

  @ApiProperty({
    description: 'Company details (JSON object)',
    required: false,
  })
  @IsOptional()
  companyDetails?: any;

  @ApiProperty({
    description: 'Registry credentials (JSON object)',
    required: false,
  })
  @IsOptional()
  registryCredentials?: any;

  @ApiProperty({
    description: 'Verification data (JSON object)',
    required: false,
  })
  @IsOptional()
  verificationData?: any;
}
