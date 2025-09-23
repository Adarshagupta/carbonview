import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, IsEnum, IsOptional } from 'class-validator';
import { UserRole } from '../../types';

export class CreateUserDto {
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Hashed password',
    example: '$2b$12$...',
  })
  @IsString()
  passwordHash: string;

  @ApiProperty({
    description: 'User role',
    enum: UserRole,
    example: UserRole.PROJECT_DEVELOPER,
  })
  @IsEnum(UserRole)
  role: UserRole;

  @ApiProperty({
    description: 'Company details (JSON object)',
    required: false,
  })
  @IsOptional()
  companyDetails?: any;
}
