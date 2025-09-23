import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsNumber, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ProjectType, RegistryType } from '../../types';

class LocationDto {
  @ApiProperty({ description: 'Country', example: 'India' })
  @IsString()
  country: string;

  @ApiProperty({ description: 'State/Province', example: 'Maharashtra' })
  @IsString()
  state: string;

  @ApiProperty({ description: 'Coordinates', example: { lat: 19.0760, lng: 72.8777 } })
  coordinates: { lat: number; lng: number };
}

export class SubmitProjectDto {
  @ApiProperty({ description: 'Project name', example: 'Solar Farm Maharashtra' })
  @IsString()
  projectName: string;

  @ApiProperty({ description: 'Project type', enum: ProjectType })
  @IsEnum(ProjectType)
  projectType: ProjectType;

  @ApiProperty({ description: 'Registry type', enum: RegistryType })
  @IsEnum(RegistryType)
  registryType: RegistryType;

  @ApiProperty({ description: 'Registry project ID', example: 'VCS-001-2024' })
  @IsString()
  registryProjectId: string;

  @ApiProperty({ description: 'Total credits issued', example: 150000 })
  @IsNumber()
  totalCreditsIssued: number;

  @ApiProperty({ description: 'Vintage year', example: 2024 })
  @IsNumber()
  vintageYear: number;

  @ApiProperty({ description: 'Issuance date', example: '2024-01-15' })
  @IsString()
  issuanceDate: string;

  @ApiProperty({ description: 'Methodology', required: false })
  @IsOptional()
  @IsString()
  methodology?: string;

  @ApiProperty({ description: 'Project description', required: false })
  @IsOptional()
  @IsString()
  projectDescription?: string;

  @ApiProperty({ description: 'Location details', type: LocationDto })
  @ValidateNested()
  @Type(() => LocationDto)
  location: LocationDto;

  @ApiProperty({ description: 'Document file names', type: [String] })
  @IsArray()
  @IsString({ each: true })
  documentNames: string[];
}
