import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, IsOptional } from 'class-validator';

export class PlaceBidDto {
  @ApiProperty({ description: 'Bid amount per credit', example: 27.50 })
  @IsNumber()
  bidAmount: number;

  @ApiProperty({ description: 'Quantity to bid for', example: 500 })
  @IsNumber()
  quantity: number;

  @ApiProperty({ description: 'Maximum auto-bid amount', example: 30.00, required: false })
  @IsOptional()
  @IsNumber()
  maxAutoBid?: number;

  @ApiProperty({ description: 'Bid notes or conditions', required: false })
  @IsOptional()
  @IsString()
  bidNotes?: string;
}
