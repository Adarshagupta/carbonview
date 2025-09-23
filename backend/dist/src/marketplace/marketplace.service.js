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
var MarketplaceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketplaceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let MarketplaceService = MarketplaceService_1 = class MarketplaceService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(MarketplaceService_1.name);
    }
    async createListing(userId, createListingDto) {
        try {
            const listing = await this.prisma.marketplaceListing.create({
                data: {
                    tokenizedCreditId: createListingDto.tokenizedCreditId,
                    sellerId: userId,
                    listingType: createListingDto.listingType,
                    pricePerCredit: createListingDto.pricePerCredit,
                    totalPrice: createListingDto.pricePerCredit * createListingDto.quantityAvailable,
                    quantity: createListingDto.quantityAvailable,
                    status: 'ACTIVE',
                },
                include: {
                    tokenizedCredit: {
                        include: {
                            registryProject: true
                        }
                    },
                    seller: {
                        select: {
                            id: true,
                            email: true,
                            role: true
                        }
                    }
                }
            });
            this.logger.log(`New ${listing.listingType} listing created: ${listing.id}`);
            return {
                id: listing.id,
                projectName: listing.tokenizedCredit?.registryProject?.projectName || 'Unknown Project',
                methodology: listing.tokenizedCredit?.registryProject?.methodology || 'Unknown Methodology',
                country: listing.tokenizedCredit?.registryProject?.location || 'Unknown Location',
                vintage: listing.tokenizedCredit?.registryProject?.verificationDate?.getFullYear()?.toString() || '2024',
                amount: listing.quantity,
                pricePerCredit: listing.pricePerCredit,
                totalPrice: listing.totalPrice,
                listingType: listing.listingType,
                status: listing.status,
                seller: listing.seller,
                project: listing.tokenizedCredit?.registryProject,
                createdAt: listing.createdAt,
                updatedAt: listing.updatedAt,
            };
        }
        catch (error) {
            this.logger.error('Error creating listing:', error);
            throw error;
        }
    }
    async getListings(page = 1, limit = 10, filters) {
        try {
            const where = {
                status: 'ACTIVE'
            };
            if (filters?.listingType) {
                where.listingType = filters.listingType;
            }
            if (filters?.minPrice) {
                where.pricePerCredit = { gte: filters.minPrice };
            }
            if (filters?.maxPrice) {
                where.pricePerCredit = { ...where.pricePerCredit, lte: filters.maxPrice };
            }
            const [listings, totalCount] = await Promise.all([
                this.prisma.marketplaceListing.findMany({
                    where,
                    include: {
                        tokenizedCredit: {
                            include: {
                                registryProject: true
                            }
                        },
                        seller: {
                            select: {
                                id: true,
                                email: true,
                                role: true
                            }
                        }
                    },
                    orderBy: { createdAt: 'desc' },
                    skip: (page - 1) * limit,
                    take: limit,
                }),
                this.prisma.marketplaceListing.count({ where })
            ]);
            return {
                listings: listings.map(listing => ({
                    id: listing.id,
                    projectName: listing.tokenizedCredit?.registryProject?.projectName || 'Unknown Project',
                    methodology: listing.tokenizedCredit?.registryProject?.methodology || 'Unknown Methodology',
                    country: listing.tokenizedCredit?.registryProject?.location || 'Unknown Location',
                    vintage: listing.tokenizedCredit?.registryProject?.verificationDate?.getFullYear()?.toString() || '2024',
                    amount: listing.quantity,
                    pricePerCredit: listing.pricePerCredit,
                    totalPrice: listing.totalPrice,
                    listingType: listing.listingType,
                    status: listing.status,
                    seller: listing.seller,
                    project: listing.tokenizedCredit?.registryProject,
                    createdAt: listing.createdAt,
                    updatedAt: listing.updatedAt,
                })),
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalCount / limit),
                    totalItems: totalCount,
                    itemsPerPage: limit,
                },
            };
        }
        catch (error) {
            this.logger.error('Error fetching listings:', error);
            return {
                listings: [],
                pagination: {
                    currentPage: page,
                    totalPages: 0,
                    totalItems: 0,
                    itemsPerPage: limit,
                },
            };
        }
    }
    async placeBid(bidderId, listingId, placeBidDto) {
        try {
            const listing = await this.prisma.marketplaceListing.findUnique({
                where: { id: listingId }
            });
            if (!listing) {
                throw new common_1.NotFoundException('Listing not found');
            }
            if (listing.status !== 'ACTIVE') {
                throw new common_1.BadRequestException('Listing is not active');
            }
            if (listing.sellerId === bidderId) {
                throw new common_1.BadRequestException('Cannot bid on your own listing');
            }
            if (listing.listingType === 'FIXED_PRICE') {
                throw new common_1.BadRequestException('Cannot bid on fixed price listing');
            }
            const bid = await this.prisma.bid.create({
                data: {
                    listingId,
                    bidderId,
                    bidAmount: placeBidDto.bidAmount,
                    status: 'ACTIVE',
                }
            });
            this.logger.log(`New bid placed on listing ${listingId}: ${placeBidDto.bidAmount}`);
            return {
                id: bid.id,
                listingId: bid.listingId,
                bidderId: bid.bidderId,
                bidAmount: bid.bidAmount,
                quantity: placeBidDto.quantity,
                status: bid.status,
                createdAt: bid.createdAt,
            };
        }
        catch (error) {
            this.logger.error('Error placing bid:', error);
            throw error;
        }
    }
    async getBidsForListing(listingId, page = 1, limit = 10) {
        try {
            const [bids, totalCount] = await Promise.all([
                this.prisma.bid.findMany({
                    where: { listingId },
                    orderBy: { createdAt: 'desc' },
                    skip: (page - 1) * limit,
                    take: limit,
                }),
                this.prisma.bid.count({ where: { listingId } })
            ]);
            return {
                bids: bids.map(bid => ({
                    id: bid.id,
                    listingId: bid.listingId,
                    bidderId: bid.bidderId,
                    bidAmount: bid.bidAmount,
                    quantity: 1,
                    status: bid.status,
                    createdAt: bid.createdAt,
                })),
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalCount / limit),
                    totalItems: totalCount,
                    itemsPerPage: limit,
                },
            };
        }
        catch (error) {
            this.logger.error('Error fetching bids for listing:', error);
            return {
                bids: [],
                pagination: {
                    currentPage: page,
                    totalPages: 0,
                    totalItems: 0,
                    itemsPerPage: limit,
                },
            };
        }
    }
    async getUserBids(userId, page = 1, limit = 10) {
        try {
            const [bids, totalCount] = await Promise.all([
                this.prisma.bid.findMany({
                    where: { bidderId: userId },
                    include: {
                        listing: {
                            include: {
                                tokenizedCredit: {
                                    include: {
                                        registryProject: true
                                    }
                                }
                            }
                        }
                    },
                    orderBy: { createdAt: 'desc' },
                    skip: (page - 1) * limit,
                    take: limit,
                }),
                this.prisma.bid.count({ where: { bidderId: userId } })
            ]);
            return {
                bids: bids.map(bid => ({
                    id: bid.id,
                    listingId: bid.listingId,
                    bidderId: bid.bidderId,
                    bidAmount: bid.bidAmount,
                    quantity: 1,
                    status: bid.status,
                    createdAt: bid.createdAt,
                    listing: bid.listing,
                })),
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalCount / limit),
                    totalItems: totalCount,
                    itemsPerPage: limit,
                },
            };
        }
        catch (error) {
            this.logger.error('Error fetching user bids:', error);
            return {
                bids: [],
                pagination: {
                    currentPage: page,
                    totalPages: 0,
                    totalItems: 0,
                    itemsPerPage: limit,
                },
            };
        }
    }
    async purchaseCredits(buyerId, listingId, quantity) {
        try {
            const listing = await this.prisma.marketplaceListing.findUnique({
                where: { id: listingId }
            });
            if (!listing) {
                throw new common_1.NotFoundException('Listing not found');
            }
            if (listing.status !== 'ACTIVE') {
                throw new common_1.BadRequestException('Listing is not active');
            }
            if (listing.listingType !== 'FIXED_PRICE') {
                throw new common_1.BadRequestException('Can only purchase fixed price listings directly');
            }
            if (quantity > listing.quantity) {
                throw new common_1.BadRequestException('Insufficient quantity available');
            }
            const totalAmount = listing.pricePerCredit * quantity;
            await this.prisma.marketplaceListing.update({
                where: { id: listingId },
                data: {
                    quantity: listing.quantity - quantity,
                    status: listing.quantity - quantity === 0 ? 'SOLD' : 'ACTIVE',
                    buyerId: listing.quantity - quantity === 0 ? buyerId : undefined,
                }
            });
            const transaction = {
                id: `tx_${Date.now()}`,
                buyerId,
                sellerId: listing.sellerId,
                listingId,
                quantityPurchased: quantity,
                pricePerCredit: listing.pricePerCredit,
                totalAmount,
                status: 'COMPLETED',
                purchaseDate: new Date(),
            };
            this.logger.log(`Direct purchase completed: ${transaction.id}`);
            return transaction;
        }
        catch (error) {
            this.logger.error('Error purchasing credits:', error);
            throw error;
        }
    }
    async acceptBid(sellerId, bidId) {
        try {
            const bid = await this.prisma.bid.findUnique({
                where: { id: bidId },
                include: { listing: true }
            });
            if (!bid) {
                throw new common_1.NotFoundException('Bid not found');
            }
            if (bid.listing.sellerId !== sellerId) {
                throw new common_1.BadRequestException('Only the seller can accept bids');
            }
            if (bid.status !== 'WINNING' && bid.status !== 'ACTIVE') {
                throw new common_1.BadRequestException('Bid is not active');
            }
            await this.prisma.bid.update({
                where: { id: bidId },
                data: { status: 'WON' }
            });
            await this.prisma.marketplaceListing.update({
                where: { id: bid.listingId },
                data: {
                    status: 'SOLD',
                    quantity: bid.listing.quantity - 1,
                    buyerId: bid.bidderId,
                }
            });
            const transaction = {
                id: `tx_${Date.now()}`,
                buyerId: bid.bidderId,
                sellerId: bid.listing.sellerId,
                listingId: bid.listingId,
                bidId: bid.id,
                quantityPurchased: 1,
                pricePerCredit: bid.bidAmount,
                totalAmount: bid.bidAmount * 1,
                status: 'COMPLETED',
                purchaseDate: new Date(),
            };
            this.logger.log(`Bid accepted: ${bidId}, Transaction: ${transaction.id}`);
            return { transaction, bid, listing: bid.listing };
        }
        catch (error) {
            this.logger.error('Error accepting bid:', error);
            throw error;
        }
    }
    async getMarketplaceStats() {
        try {
            const [totalListings, activeListings, auctionListings, fixedPriceListings, totalBids, activeBids, averageBidAmount, totalVolume] = await Promise.all([
                this.prisma.marketplaceListing.count(),
                this.prisma.marketplaceListing.count({ where: { status: 'ACTIVE' } }),
                this.prisma.marketplaceListing.count({ where: { listingType: 'AUCTION' } }),
                this.prisma.marketplaceListing.count({ where: { listingType: 'FIXED_PRICE' } }),
                this.prisma.bid.count(),
                this.prisma.bid.count({ where: { status: { in: ['ACTIVE', 'WINNING'] } } }),
                this.prisma.bid.aggregate({
                    _avg: { bidAmount: true }
                }).then(result => result._avg.bidAmount || 0),
                this.prisma.marketplaceListing.aggregate({
                    _sum: { totalPrice: true }
                }).then(result => result._sum.totalPrice || 0)
            ]);
            return {
                totalListings,
                activeListings,
                auctionListings,
                fixedPriceListings,
                totalBids,
                activeBids,
                averageBidAmount,
                totalVolume,
                averagePrice: totalListings > 0 ? totalVolume / totalListings : 0,
                totalCredits: await this.prisma.marketplaceListing.aggregate({
                    _sum: { quantity: true }
                }).then(result => result._sum.quantity || 0)
            };
        }
        catch (error) {
            this.logger.error('Error fetching marketplace stats:', error);
            return {
                totalListings: 0,
                activeListings: 0,
                auctionListings: 0,
                fixedPriceListings: 0,
                totalBids: 0,
                activeBids: 0,
                averageBidAmount: 0,
                totalVolume: 0,
                averagePrice: 0,
                totalCredits: 0
            };
        }
    }
};
exports.MarketplaceService = MarketplaceService;
exports.MarketplaceService = MarketplaceService = MarketplaceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MarketplaceService);
//# sourceMappingURL=marketplace.service.js.map