import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { CreateListingDto, ListingType } from './dto/create-listing.dto';
import { PlaceBidDto } from './dto/place-bid.dto';
import { PrismaService } from '../prisma/prisma.service';

export interface Listing {
  id: string;
  projectName: string;
  methodology: string;
  country: string;
  vintage: string;
  amount: number;
  pricePerCredit: number;
  totalPrice: number;
  listingType: 'FIXED_PRICE' | 'AUCTION';
  status: 'ACTIVE' | 'SOLD' | 'EXPIRED' | 'CANCELLED';
  seller?: {
    id: string;
    email: string;
    role: string;
  };
  project?: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface Bid {
  id: string;
  listingId: string;
  bidderId: string;
  bidAmount: number;
  quantity: number;
  status: 'ACTIVE' | 'OUTBID' | 'WINNING' | 'WON' | 'CANCELLED';
  createdAt: Date;
  listing?: any;
}

@Injectable()
export class MarketplaceService {
  private readonly logger = new Logger(MarketplaceService.name);
  
  constructor(private prisma: PrismaService) {}

  async createListing(userId: string, createListingDto: CreateListingDto): Promise<Listing> {
    try {
      const listing = await (this.prisma as any).marketplaceListing.create({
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
      } as Listing;
    } catch (error) {
      this.logger.error('Error creating listing:', error);
      throw error;
    }
  }

  async getListings(page = 1, limit = 10, filters?: any) {
    try {
      const where: any = {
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
        (this.prisma as any).marketplaceListing.findMany({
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
        (this.prisma as any).marketplaceListing.count({ where })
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
    } catch (error) {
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

  async placeBid(bidderId: string, listingId: string, placeBidDto: PlaceBidDto): Promise<Bid> {
    try {
      const listing = await (this.prisma as any).marketplaceListing.findUnique({
        where: { id: listingId }
      });

      if (!listing) {
        throw new NotFoundException('Listing not found');
      }

      if (listing.status !== 'ACTIVE') {
        throw new BadRequestException('Listing is not active');
      }

      if (listing.sellerId === bidderId) {
        throw new BadRequestException('Cannot bid on your own listing');
      }

      if (listing.listingType === 'FIXED_PRICE') {
        throw new BadRequestException('Cannot bid on fixed price listing');
      }

      const bid = await (this.prisma as any).bid.create({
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
        quantity: placeBidDto.quantity, // Use the input quantity
        status: bid.status,
        createdAt: bid.createdAt,
      } as Bid;
    } catch (error) {
      this.logger.error('Error placing bid:', error);
      throw error;
    }
  }

  async getBidsForListing(listingId: string, page = 1, limit = 10) {
    try {
      const [bids, totalCount] = await Promise.all([
        (this.prisma as any).bid.findMany({
          where: { listingId },
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        (this.prisma as any).bid.count({ where: { listingId } })
      ]);

      return {
        bids: bids.map(bid => ({
          id: bid.id,
          listingId: bid.listingId,
          bidderId: bid.bidderId,
          bidAmount: bid.bidAmount,
          quantity: 1, // Default quantity since it's not stored in the database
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
    } catch (error) {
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

  async getUserBids(userId: string, page = 1, limit = 10) {
    try {
      const [bids, totalCount] = await Promise.all([
        (this.prisma as any).bid.findMany({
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
        (this.prisma as any).bid.count({ where: { bidderId: userId } })
      ]);

      return {
        bids: bids.map(bid => ({
          id: bid.id,
          listingId: bid.listingId,
          bidderId: bid.bidderId,
          bidAmount: bid.bidAmount,
          quantity: 1, // Default quantity since it's not stored in the database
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
    } catch (error) {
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

  async purchaseCredits(buyerId: string, listingId: string, quantity: number) {
    try {
      const listing = await (this.prisma as any).marketplaceListing.findUnique({
        where: { id: listingId }
      });

      if (!listing) {
        throw new NotFoundException('Listing not found');
      }

      if (listing.status !== 'ACTIVE') {
        throw new BadRequestException('Listing is not active');
      }

      if (listing.listingType !== 'FIXED_PRICE') {
        throw new BadRequestException('Can only purchase fixed price listings directly');
      }

      if (quantity > listing.quantity) {
        throw new BadRequestException('Insufficient quantity available');
      }

      const totalAmount = listing.pricePerCredit * quantity;

      // Update listing
      await (this.prisma as any).marketplaceListing.update({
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
    } catch (error) {
      this.logger.error('Error purchasing credits:', error);
      throw error;
    }
  }

  async acceptBid(sellerId: string, bidId: string) {
    try {
      const bid = await (this.prisma as any).bid.findUnique({
        where: { id: bidId },
        include: { listing: true }
      });

      if (!bid) {
        throw new NotFoundException('Bid not found');
      }

      if (bid.listing.sellerId !== sellerId) {
        throw new BadRequestException('Only the seller can accept bids');
      }

      if (bid.status !== 'WINNING' && bid.status !== 'ACTIVE') {
        throw new BadRequestException('Bid is not active');
      }

      // Accept the bid
      await (this.prisma as any).bid.update({
        where: { id: bidId },
        data: { status: 'WON' }
      });

      await (this.prisma as any).marketplaceListing.update({
        where: { id: bid.listingId },
        data: {
          status: 'SOLD',
          quantity: bid.listing.quantity - 1, // Assume quantity of 1 for bids
          buyerId: bid.bidderId,
        }
      });

      const transaction = {
        id: `tx_${Date.now()}`,
        buyerId: bid.bidderId,
        sellerId: bid.listing.sellerId,
        listingId: bid.listingId,
        bidId: bid.id,
        quantityPurchased: 1, // Assume quantity of 1 for bids
        pricePerCredit: bid.bidAmount,
        totalAmount: bid.bidAmount * 1, // Assume quantity of 1 for bids
        status: 'COMPLETED',
        purchaseDate: new Date(),
      };

      this.logger.log(`Bid accepted: ${bidId}, Transaction: ${transaction.id}`);

      return { transaction, bid, listing: bid.listing };
    } catch (error) {
      this.logger.error('Error accepting bid:', error);
      throw error;
    }
  }

  async getMarketplaceStats() {
    try {
      const [
        totalListings,
        activeListings,
        auctionListings,
        fixedPriceListings,
        totalBids,
        activeBids,
        averageBidAmount,
        totalVolume
      ] = await Promise.all([
        (this.prisma as any).marketplaceListing.count(),
        (this.prisma as any).marketplaceListing.count({ where: { status: 'ACTIVE' } }),
        (this.prisma as any).marketplaceListing.count({ where: { listingType: 'AUCTION' } }),
        (this.prisma as any).marketplaceListing.count({ where: { listingType: 'FIXED_PRICE' } }),
        (this.prisma as any).bid.count(),
        (this.prisma as any).bid.count({ where: { status: { in: ['ACTIVE', 'WINNING'] } } }),
        (this.prisma as any).bid.aggregate({
          _avg: { bidAmount: true }
        }).then(result => result._avg.bidAmount || 0),
        (this.prisma as any).marketplaceListing.aggregate({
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
        totalCredits: await (this.prisma as any).marketplaceListing.aggregate({
          _sum: { quantity: true }
        }).then(result => result._sum.quantity || 0)
      };
    } catch (error) {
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

}