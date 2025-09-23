import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';

import { MarketplaceService } from './marketplace.service';
import { CreateListingDto, ListingType } from './dto/create-listing.dto';
import { PlaceBidDto } from './dto/place-bid.dto';

@ApiTags('Marketplace')
@Controller('marketplace')
export class MarketplaceController {
  constructor(private marketplaceService: MarketplaceService) {}

  @Post('listings')
  @ApiOperation({
    summary: 'Create marketplace listing',
    description: 'Create a new listing for carbon credits (fixed price, auction, or bid-to-earn)',
  })
  @ApiBody({
    description: 'Listing details',
    schema: {
      type: 'object',
      properties: {
        tokenizedCreditId: { type: 'string', example: 'uuid' },
        listingType: { 
          type: 'string', 
          enum: ['FIXED_PRICE', 'AUCTION', 'BID_TO_EARN'],
          example: 'AUCTION' 
        },
        pricePerCredit: { type: 'number', example: 25.50 },
        reservePrice: { type: 'number', example: 20.00 },
        currency: { 
          type: 'string', 
          enum: ['USD', 'EUR', 'ETH', 'USDC'],
          example: 'USD' 
        },
        quantityAvailable: { type: 'number', example: 1000 },
        auctionEndDate: { type: 'string', format: 'date-time', example: '2024-12-31T23:59:59Z' },
        autoExtend: { type: 'boolean', example: true },
        expiryDate: { type: 'string', format: 'date', example: '2024-12-31' },
        listingMetadata: { type: 'object' },
      },
      required: ['tokenizedCreditId', 'listingType', 'pricePerCredit', 'currency', 'quantityAvailable'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Listing created successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Listing created successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            listingType: { type: 'string' },
            pricePerCredit: { type: 'number' },
            currency: { type: 'string' },
            quantityAvailable: { type: 'number' },
            status: { type: 'string', example: 'ACTIVE' },
            auctionEndDate: { type: 'string', format: 'date-time' },
            autoExtend: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async createListing(@Body() createListingDto: CreateListingDto) {
    const result = await this.marketplaceService.createListing(
      'mock-user-id',
      createListingDto,
    );

    return {
      success: true,
      message: 'Listing created successfully',
      data: result,
    };
  }

  @Get('listings')
  @ApiOperation({
    summary: 'Get marketplace listings',
    description: 'Retrieve available carbon credit listings with filtering and bidding information',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ 
    name: 'listingType', 
    required: false, 
    enum: ListingType,
    description: 'Filter by listing type' 
  })
  @ApiQuery({ name: 'minPrice', required: false, type: Number, description: 'Minimum price filter' })
  @ApiQuery({ name: 'maxPrice', required: false, type: Number, description: 'Maximum price filter' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Listings retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            listings: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  listingType: { type: 'string' },
                  pricePerCredit: { type: 'number' },
                  currentHighestBid: { type: 'number' },
                  currency: { type: 'string' },
                  quantityAvailable: { type: 'number' },
                  totalBids: { type: 'number' },
                  timeRemaining: { type: 'string', example: '2d 5h' },
                  isExpiringSoon: { type: 'boolean' },
                  status: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                },
              },
            },
            pagination: {
              type: 'object',
              properties: {
                currentPage: { type: 'number' },
                totalPages: { type: 'number' },
                totalItems: { type: 'number' },
                itemsPerPage: { type: 'number' },
              },
            },
          },
        },
      },
    },
  })
  async getListings(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('listingType') listingType?: ListingType,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
  ) {
    const result = await this.marketplaceService.getListings(page, limit, {
      listingType,
      minPrice,
      maxPrice,
    });

    return {
      success: true,
      data: result,
    };
  }

  @Post('listings/:listingId/bid')
  @ApiOperation({
    summary: 'Place bid on auction',
    description: 'Place a bid on an auction listing with optional auto-bidding',
  })
  @ApiParam({ name: 'listingId', description: 'Listing ID', example: 'mp_abc123' })
  @ApiBody({
    description: 'Bid details',
    schema: {
      type: 'object',
      properties: {
        bidAmount: { type: 'number', example: 27.50 },
        quantity: { type: 'number', example: 500 },
        maxAutoBid: { type: 'number', example: 30.00 },
        bidNotes: { type: 'string', example: 'Urgent requirement for Q1 2024' },
      },
      required: ['bidAmount', 'quantity'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Bid placed successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Bid placed successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            listingId: { type: 'string' },
            bidAmount: { type: 'number' },
            quantity: { type: 'number' },
            status: { type: 'string', example: 'WINNING' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid bid (too low, auction ended, etc.)',
  })
  async placeBid(
    @Param('listingId') listingId: string,
    @Body() placeBidDto: PlaceBidDto,
  ) {
    const result = await this.marketplaceService.placeBid(
      'mock-bidder-id',
      listingId,
      placeBidDto,
    );

    return {
      success: true,
      message: 'Bid placed successfully',
      data: result,
    };
  }

  @Get('listings/:listingId/bids')
  @ApiOperation({
    summary: 'Get bids for listing',
    description: 'Retrieve all bids for a specific listing',
  })
  @ApiParam({ name: 'listingId', description: 'Listing ID', example: 'mp_abc123' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Bids retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            bids: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  bidderId: { type: 'string' },
                  bidAmount: { type: 'number' },
                  quantity: { type: 'number' },
                  status: { type: 'string' },
                  bidNotes: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                },
              },
            },
            pagination: { type: 'object' },
          },
        },
      },
    },
  })
  async getBidsForListing(
    @Param('listingId') listingId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const result = await this.marketplaceService.getBidsForListing(listingId, page, limit);

    return {
      success: true,
      data: result,
    };
  }

  @Get('my-bids')
  @ApiOperation({
    summary: 'Get user bids',
    description: 'Retrieve all bids placed by the current user',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User bids retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            bids: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  listingId: { type: 'string' },
                  bidAmount: { type: 'number' },
                  quantity: { type: 'number' },
                  status: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                  listing: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      listingType: { type: 'string' },
                      status: { type: 'string' },
                      currentHighestBid: { type: 'number' },
                    },
                  },
                },
              },
            },
            pagination: { type: 'object' },
          },
        },
      },
    },
  })
  async getUserBids(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const result = await this.marketplaceService.getUserBids('mock-user-id', page, limit);

    return {
      success: true,
      data: result,
    };
  }

  @Post('listings/:listingId/purchase')
  @ApiOperation({
    summary: 'Purchase credits directly',
    description: 'Purchase carbon credits from a fixed-price listing',
  })
  @ApiParam({ name: 'listingId', description: 'Listing ID', example: 'mp_abc123' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        quantity: { type: 'number', example: 500 },
      },
      required: ['quantity'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Purchase completed successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Purchase completed successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            quantityPurchased: { type: 'number' },
            pricePerCredit: { type: 'number' },
            totalAmount: { type: 'number' },
            currency: { type: 'string' },
            status: { type: 'string', example: 'COMPLETED' },
            purchaseDate: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async purchaseCredits(
    @Param('listingId') listingId: string,
    @Body() body: { quantity: number },
  ) {
    const result = await this.marketplaceService.purchaseCredits(
      'mock-buyer-id',
      listingId,
      body.quantity,
    );

    return {
      success: true,
      message: 'Purchase completed successfully',
      data: result,
    };
  }

  @Post('purchase/:listingId')
  @ApiOperation({
    summary: 'Purchase credits directly (legacy endpoint)',
    description: 'Purchase carbon credits from a fixed-price listing',
  })
  @ApiParam({ name: 'listingId', description: 'Listing ID', example: 'mp_abc123' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        quantity: { type: 'number', example: 500 },
      },
      required: ['quantity'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Purchase completed successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Purchase completed successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            quantityPurchased: { type: 'number' },
            pricePerCredit: { type: 'number' },
            totalAmount: { type: 'number' },
            currency: { type: 'string' },
            status: { type: 'string', example: 'COMPLETED' },
            purchaseDate: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async purchaseCreditsLegacy(
    @Param('listingId') listingId: string,
    @Body() body: { quantity: number },
  ) {
    const result = await this.marketplaceService.purchaseCredits(
      'mock-buyer-id',
      listingId,
      body.quantity,
    );

    return {
      success: true,
      message: 'Purchase completed successfully',
      data: result,
    };
  }

  @Put('bids/:bidId/accept')
  @ApiOperation({
    summary: 'Accept bid (Seller only)',
    description: 'Accept a winning bid on an auction listing',
  })
  @ApiParam({ name: 'bidId', description: 'Bid ID', example: 'mp_bid123' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Bid accepted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Bid accepted successfully' },
        data: {
          type: 'object',
          properties: {
            transaction: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                quantityPurchased: { type: 'number' },
                pricePerCredit: { type: 'number' },
                totalAmount: { type: 'number' },
                status: { type: 'string', example: 'COMPLETED' },
              },
            },
            bid: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                status: { type: 'string', example: 'WON' },
              },
            },
          },
        },
      },
    },
  })
  async acceptBid(@Param('bidId') bidId: string) {
    const result = await this.marketplaceService.acceptBid('mock-seller-id', bidId);

    return {
      success: true,
      message: 'Bid accepted successfully',
      data: result,
    };
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Get marketplace statistics',
    description: 'Retrieve comprehensive marketplace statistics including bidding activity',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Marketplace statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            totalListings: { type: 'number', example: 150 },
            activeListings: { type: 'number', example: 85 },
            auctionListings: { type: 'number', example: 45 },
            fixedPriceListings: { type: 'number', example: 40 },
            totalBids: { type: 'number', example: 320 },
            activeBids: { type: 'number', example: 120 },
            averageBidAmount: { type: 'number', example: 26.75 },
            totalVolume: { type: 'number', example: 2500000 },
          },
        },
      },
    },
  })
  async getMarketplaceStats() {
    const stats = await this.marketplaceService.getMarketplaceStats();

    return {
      success: true,
      data: stats,
    };
  }
}
