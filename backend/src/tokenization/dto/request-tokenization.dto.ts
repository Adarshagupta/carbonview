import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsArray } from 'class-validator';

export class RequestTokenizationDto {
  @ApiProperty({ description: 'Registry project ID', example: 'uuid' })
  @IsString()
  registryProjectId: string;

  @ApiProperty({ description: 'Number of credits to tokenize', example: 50000 })
  @IsNumber()
  quantityToTokenize: number;

  @ApiProperty({ description: 'Registry credit serial numbers', type: [String] })
  @IsArray()
  @IsString({ each: true })
  registryCreditSerialNumbers: string[];

  @ApiProperty({ description: 'Recipient wallet address', example: '0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1' })
  @IsString()
  recipientAddress: string;

  @ApiProperty({ description: 'Additional metadata', required: false })
  @IsOptional()
  metadata?: any;
}
