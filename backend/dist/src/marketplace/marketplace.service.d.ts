import { CreateListingDto } from './dto/create-listing.dto';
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
export declare class MarketplaceService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    createListing(userId: string, createListingDto: CreateListingDto): Promise<Listing>;
    getListings(page?: number, limit?: number, filters?: any): Promise<{
        listings: any;
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: any;
            itemsPerPage: number;
        };
    }>;
    placeBid(bidderId: string, listingId: string, placeBidDto: PlaceBidDto): Promise<Bid>;
    getBidsForListing(listingId: string, page?: number, limit?: number): Promise<{
        bids: any;
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: any;
            itemsPerPage: number;
        };
    }>;
    getUserBids(userId: string, page?: number, limit?: number): Promise<{
        bids: any;
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: any;
            itemsPerPage: number;
        };
    }>;
    purchaseCredits(buyerId: string, listingId: string, quantity: number): Promise<{
        id: string;
        buyerId: string;
        sellerId: any;
        listingId: string;
        quantityPurchased: number;
        pricePerCredit: any;
        totalAmount: number;
        status: string;
        purchaseDate: Date;
    }>;
    acceptBid(sellerId: string, bidId: string): Promise<{
        transaction: {
            id: string;
            buyerId: any;
            sellerId: any;
            listingId: any;
            bidId: any;
            quantityPurchased: number;
            pricePerCredit: any;
            totalAmount: number;
            status: string;
            purchaseDate: Date;
        };
        bid: any;
        listing: any;
    }>;
    getMarketplaceStats(): Promise<{
        totalListings: any;
        activeListings: any;
        auctionListings: any;
        fixedPriceListings: any;
        totalBids: any;
        activeBids: any;
        averageBidAmount: any;
        totalVolume: any;
        averagePrice: number;
        totalCredits: any;
    }>;
}
