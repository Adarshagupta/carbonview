"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketplaceController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const marketplace_service_1 = require("./marketplace.service");
const create_listing_dto_1 = require("./dto/create-listing.dto");
const place_bid_dto_1 = require("./dto/place-bid.dto");
let MarketplaceController = class MarketplaceController {
    constructor(marketplaceService) {
        this.marketplaceService = marketplaceService;
    }
    async createListing(createListingDto) {
        const result = await this.marketplaceService.createListing('mock-user-id', createListingDto);
        return {
            success: true,
            message: 'Listing created successfully',
            data: result,
        };
    }
    async getListings(page, limit, listingType, minPrice, maxPrice) {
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
    async placeBid(listingId, placeBidDto) {
        const result = await this.marketplaceService.placeBid('mock-bidder-id', listingId, placeBidDto);
        return {
            success: true,
            message: 'Bid placed successfully',
            data: result,
        };
    }
    async getBidsForListing(listingId, page, limit) {
        const result = await this.marketplaceService.getBidsForListing(listingId, page, limit);
        return {
            success: true,
            data: result,
        };
    }
    async getUserBids(page, limit) {
        const result = await this.marketplaceService.getUserBids('mock-user-id', page, limit);
        return {
            success: true,
            data: result,
        };
    }
    async purchaseCredits(listingId, body) {
        const result = await this.marketplaceService.purchaseCredits('mock-buyer-id', listingId, body.quantity);
        return {
            success: true,
            message: 'Purchase completed successfully',
            data: result,
        };
    }
    async purchaseCreditsLegacy(listingId, body) {
        const result = await this.marketplaceService.purchaseCredits('mock-buyer-id', listingId, body.quantity);
        return {
            success: true,
            message: 'Purchase completed successfully',
            data: result,
        };
    }
    async acceptBid(bidId) {
        const result = await this.marketplaceService.acceptBid('mock-seller-id', bidId);
        return {
            success: true,
            message: 'Bid accepted successfully',
            data: result,
        };
    }
    async getMarketplaceStats() {
        const stats = await this.marketplaceService.getMarketplaceStats();
        return {
            success: true,
            data: stats,
        };
    }
};
exports.MarketplaceController = MarketplaceController;
__decorate([
    (0, common_1.Post)('listings'),
    (0, swagger_1.ApiOperation)({
        summary: 'Create marketplace listing',
        description: 'Create a new listing for carbon credits (fixed price, auction, or bid-to-earn)',
    }),
    (0, swagger_1.ApiBody)({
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
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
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
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_listing_dto_1.CreateListingDto]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "createListing", null);
__decorate([
    (0, common_1.Get)('listings'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get marketplace listings',
        description: 'Retrieve available carbon credit listings with filtering and bidding information',
    }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, example: 1 }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, example: 10 }),
    (0, swagger_1.ApiQuery)({
        name: 'listingType',
        required: false,
        enum: create_listing_dto_1.ListingType,
        description: 'Filter by listing type'
    }),
    (0, swagger_1.ApiQuery)({ name: 'minPrice', required: false, type: Number, description: 'Minimum price filter' }),
    (0, swagger_1.ApiQuery)({ name: 'maxPrice', required: false, type: Number, description: 'Maximum price filter' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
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
    }),
    __param(0, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(10), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('listingType')),
    __param(3, (0, common_1.Query)('minPrice')),
    __param(4, (0, common_1.Query)('maxPrice')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, Number, Number]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "getListings", null);
__decorate([
    (0, common_1.Post)('listings/:listingId/bid'),
    (0, swagger_1.ApiOperation)({
        summary: 'Place bid on auction',
        description: 'Place a bid on an auction listing with optional auto-bidding',
    }),
    (0, swagger_1.ApiParam)({ name: 'listingId', description: 'Listing ID', example: 'mp_abc123' }),
    (0, swagger_1.ApiBody)({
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
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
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
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.BAD_REQUEST,
        description: 'Invalid bid (too low, auction ended, etc.)',
    }),
    __param(0, (0, common_1.Param)('listingId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, place_bid_dto_1.PlaceBidDto]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "placeBid", null);
__decorate([
    (0, common_1.Get)('listings/:listingId/bids'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get bids for listing',
        description: 'Retrieve all bids for a specific listing',
    }),
    (0, swagger_1.ApiParam)({ name: 'listingId', description: 'Listing ID', example: 'mp_abc123' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, example: 1 }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, example: 10 }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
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
    }),
    __param(0, (0, common_1.Param)('listingId')),
    __param(1, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(10), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "getBidsForListing", null);
__decorate([
    (0, common_1.Get)('my-bids'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get user bids',
        description: 'Retrieve all bids placed by the current user',
    }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, example: 1 }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, example: 10 }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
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
    }),
    __param(0, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(10), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "getUserBids", null);
__decorate([
    (0, common_1.Post)('listings/:listingId/purchase'),
    (0, swagger_1.ApiOperation)({
        summary: 'Purchase credits directly',
        description: 'Purchase carbon credits from a fixed-price listing',
    }),
    (0, swagger_1.ApiParam)({ name: 'listingId', description: 'Listing ID', example: 'mp_abc123' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                quantity: { type: 'number', example: 500 },
            },
            required: ['quantity'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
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
    }),
    __param(0, (0, common_1.Param)('listingId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "purchaseCredits", null);
__decorate([
    (0, common_1.Post)('purchase/:listingId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Purchase credits directly (legacy endpoint)',
        description: 'Purchase carbon credits from a fixed-price listing',
    }),
    (0, swagger_1.ApiParam)({ name: 'listingId', description: 'Listing ID', example: 'mp_abc123' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                quantity: { type: 'number', example: 500 },
            },
            required: ['quantity'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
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
    }),
    __param(0, (0, common_1.Param)('listingId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "purchaseCreditsLegacy", null);
__decorate([
    (0, common_1.Put)('bids/:bidId/accept'),
    (0, swagger_1.ApiOperation)({
        summary: 'Accept bid (Seller only)',
        description: 'Accept a winning bid on an auction listing',
    }),
    (0, swagger_1.ApiParam)({ name: 'bidId', description: 'Bid ID', example: 'mp_bid123' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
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
    }),
    __param(0, (0, common_1.Param)('bidId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "acceptBid", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get marketplace statistics',
        description: 'Retrieve comprehensive marketplace statistics including bidding activity',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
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
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], MarketplaceController.prototype, "getMarketplaceStats", null);
exports.MarketplaceController = MarketplaceController = __decorate([
    (0, swagger_1.ApiTags)('Marketplace'),
    (0, common_1.Controller)('marketplace'),
    __metadata("design:paramtypes", [marketplace_service_1.MarketplaceService])
], MarketplaceController);
//# sourceMappingURL=marketplace.controller.js.map