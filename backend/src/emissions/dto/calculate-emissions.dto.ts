import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsEnum, IsOptional } from 'class-validator';
import { ActivityType, EmissionScope } from './create-emissions-report.dto';

export class CalculateEmissionsDto {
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

  @ApiProperty({ description: 'Country/region for emission factors', example: 'US' })
  @IsString()
  country: string;

  @ApiProperty({ description: 'Specific fuel/energy type', required: false, example: 'Natural Gas' })
  @IsOptional()
  @IsString()
  fuelType?: string;

  @ApiProperty({ description: 'Vehicle type for transportation', required: false, example: 'Passenger Car' })
  @IsOptional()
  @IsString()
  vehicleType?: string;

  @ApiProperty({ description: 'Distance for transportation emissions', required: false, example: 1000 })
  @IsOptional()
  @IsNumber()
  distance?: number;
}
