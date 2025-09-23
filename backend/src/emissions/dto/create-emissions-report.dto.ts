import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsDateString, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export enum EmissionScope {
  SCOPE_1 = 'SCOPE_1', // Direct emissions
  SCOPE_2 = 'SCOPE_2', // Indirect emissions from energy
  SCOPE_3 = 'SCOPE_3', // Other indirect emissions
}

export enum ActivityType {
  ELECTRICITY_CONSUMPTION = 'ELECTRICITY_CONSUMPTION',
  FUEL_COMBUSTION = 'FUEL_COMBUSTION',
  TRANSPORTATION = 'TRANSPORTATION',
  INDUSTRIAL_PROCESSES = 'INDUSTRIAL_PROCESSES',
  WASTE_MANAGEMENT = 'WASTE_MANAGEMENT',
  BUSINESS_TRAVEL = 'BUSINESS_TRAVEL',
  EMPLOYEE_COMMUTING = 'EMPLOYEE_COMMUTING',
  SUPPLY_CHAIN = 'SUPPLY_CHAIN',
}

class ActivityDataDto {
  @ApiProperty({ description: 'Activity type', enum: ActivityType })
  @IsEnum(ActivityType)
  activityType: ActivityType;

  @ApiProperty({ description: 'Emission scope', enum: EmissionScope })
  @IsEnum(EmissionScope)
  scope: EmissionScope;

  @ApiProperty({ description: 'Activity amount/quantity', example: 12500 })
  @IsNumber()
  quantity: number;

  @ApiProperty({ description: 'Unit of measurement', example: 'kWh' })
  @IsString()
  unit: string;

  @ApiProperty({ description: 'Emission factor used', example: 0.5 })
  @IsNumber()
  emissionFactor: number;

  @ApiProperty({ description: 'Emission factor unit', example: 'kg CO2e/kWh' })
  @IsString()
  emissionFactorUnit: string;

  @ApiProperty({ description: 'Calculated emissions for this activity', example: 6250 })
  @IsNumber()
  calculatedEmissions: number;

  @ApiProperty({ description: 'Additional notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateEmissionsReportDto {
  @ApiProperty({ description: 'Reporting period start date', example: '2024-01-01' })
  @IsDateString()
  reportingPeriodStart: string;

  @ApiProperty({ description: 'Reporting period end date', example: '2024-12-31' })
  @IsDateString()
  reportingPeriodEnd: string;

  @ApiProperty({ description: 'Scope 1 total emissions (tCO2e)', example: 1250.5 })
  @IsNumber()
  scope1Emissions: number;

  @ApiProperty({ description: 'Scope 2 total emissions (tCO2e)', example: 2340.8 })
  @IsNumber()
  scope2Emissions: number;

  @ApiProperty({ description: 'Scope 3 total emissions (tCO2e)', required: false, example: 5670.2 })
  @IsOptional()
  @IsNumber()
  scope3Emissions?: number;

  @ApiProperty({ description: 'Total emissions (tCO2e)', example: 9261.5 })
  @IsNumber()
  totalEmissions: number;

  @ApiProperty({ description: 'Calculation methodology used', example: 'GHG Protocol Corporate Standard' })
  @IsString()
  calculationMethodology: string;

  @ApiProperty({ description: 'Activity data breakdown', type: [ActivityDataDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActivityDataDto)
  activityData: ActivityDataDto[];

  @ApiProperty({ description: 'Supporting document names', type: [String] })
  @IsArray()
  @IsString({ each: true })
  supportingDocuments: string[];

  @ApiProperty({ description: 'Additional metadata', required: false })
  @IsOptional()
  metadata?: any;
}
