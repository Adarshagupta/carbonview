import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { UserRole } from '../../types';

class CompanyDetailsDto {
  @ApiProperty({ description: 'Company name', example: 'Green Energy Solutions Ltd' })
  @IsString()
  @IsOptional()
  companyName?: string;

  @ApiProperty({ description: 'Business type', example: 'CORPORATION' })
  @IsString()
  @IsOptional()
  businessType?: string;

  @ApiProperty({ description: 'Industry sector', example: 'Renewable Energy' })
  @IsString()
  @IsOptional()
  industry?: string;

  @ApiProperty({ description: 'Company website', example: 'https://greenenergy.com' })
  @IsString()
  @IsOptional()
  website?: string;
}

export class RegisterDto {
  @ApiProperty({
    description: 'User email address',
    example: 'developer@greenenergy.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'User password (minimum 8 characters)',
    example: 'SecurePass123!',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({
    description: 'User role in the platform',
    enum: UserRole,
    example: UserRole.PROJECT_DEVELOPER,
  })
  @IsEnum(UserRole)
  role: UserRole;

  @ApiProperty({
    description: 'Company details (required for business users)',
    type: CompanyDetailsDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => CompanyDetailsDto)
  @IsOptional()
  companyDetails?: CompanyDetailsDto;
}
