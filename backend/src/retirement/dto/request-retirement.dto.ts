import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsArray } from 'class-validator';

export class RequestRetirementDto {
  @ApiProperty({ description: 'Tokenized credit ID to retire', example: 'tkn_xyz789' })
  @IsString()
  tokenizedCreditId: string;

  @ApiProperty({ description: 'Number of credits to retire', example: 1000 })
  @IsNumber()
  creditsToRetire: number;

  @ApiProperty({ description: 'Emissions report ID (if offsetting specific emissions)', required: false })
  @IsOptional()
  @IsString()
  emissionsReportId?: string;

  @ApiProperty({ 
    description: 'Reason for retirement', 
    example: 'Offsetting company emissions for Q4 2024' 
  })
  @IsString()
  retirementReason: string;

  @ApiProperty({ 
    description: 'Detailed justification for retirement', 
    required: false,
    example: 'Retiring credits to offset 1000 tCO2e of Scope 1 and 2 emissions from our manufacturing operations' 
  })
  @IsOptional()
  @IsString()
  retirementJustification?: string;

  @ApiProperty({ 
    description: 'Supporting document names', 
    type: [String],
    example: ['emissions-report-2024-q4.pdf', 'verification-statement.pdf'] 
  })
  @IsArray()
  @IsString({ each: true })
  supportingDocuments: string[];

  @ApiProperty({ description: 'Additional metadata', required: false })
  @IsOptional()
  metadata?: any;
}
