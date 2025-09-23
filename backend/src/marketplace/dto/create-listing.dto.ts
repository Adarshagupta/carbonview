import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsEnum, IsOptional, IsDateString, IsBoolean } from 'class-validator';

export enum Currency {
  USD = 'USD',
  EUR = 'EUR',
  ETH = 'ETH',
  USDC = 'USDC',
}

export enum ListingType {
  FIXED_PRICE = 'FIXED_PRICE',
  AUCTION = 'AUCTION',
  BID_TO_EARN = 'BID_TO_EARN',
}

export class CreateListingDto {
  @ApiProperty({ description: 'Tokenized credit ID', example: 'uuid' })
  @IsString()
  tokenizedCreditId: string;

  @ApiProperty({ description: 'Listing type', enum: ListingType, example: ListingType.AUCTION })
  @IsEnum(ListingType)
  listingType: ListingType;

  @ApiProperty({ description: 'Price per credit (for fixed price) or starting bid', example: 25.50 })
  @IsNumber()
  pricePerCredit: number;

  @ApiProperty({ description: 'Reserve price (minimum acceptable bid)', example: 20.00, required: false })
  @IsOptional()
  @IsNumber()
  reservePrice?: number;

  @ApiProperty({ description: 'Currency', enum: Currency, example: Currency.USD })
  @IsEnum(Currency)
  currency: Currency;

  @ApiProperty({ description: 'Quantity available', example: 1000 })
  @IsNumber()
  quantityAvailable: number;

  @ApiProperty({ description: 'Auction end date', required: false, example: '2024-12-31T23:59:59Z' })
  @IsOptional()
  @IsDateString()
  auctionEndDate?: string;

  @ApiProperty({ description: 'Auto-extend auction on last minute bids', example: true, required: false })
  @IsOptional()
  @IsBoolean()
  autoExtend?: boolean;

  @ApiProperty({ description: 'Expiry date', required: false, example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @ApiProperty({ description: 'Additional metadata', required: false })
  @IsOptional()
  listingMetadata?: any;
}
