import { MarketplaceService } from './marketplace.service';
import { CreateListingDto, ListingType } from './dto/create-listing.dto';
import { PlaceBidDto } from './dto/place-bid.dto';
export declare class MarketplaceController {
    private marketplaceService;
    constructor(marketplaceService: MarketplaceService);
    createListing(createListingDto: CreateListingDto): Promise<{
        success: boolean;
        message: string;
        data: import("./marketplace.service").Listing;
    }>;
    getListings(page: number, limit: number, listingType?: ListingType, minPrice?: number, maxPrice?: number): Promise<{
        success: boolean;
        data: {
            listings: any;
            pagination: {
                currentPage: number;
                totalPages: number;
                totalItems: any;
                itemsPerPage: number;
            };
        };
    }>;
    placeBid(listingId: string, placeBidDto: PlaceBidDto): Promise<{
        success: boolean;
        message: string;
        data: import("./marketplace.service").Bid;
    }>;
    getBidsForListing(listingId: string, page: number, limit: number): Promise<{
        success: boolean;
        data: {
            bids: any;
            pagination: {
                currentPage: number;
                totalPages: number;
                totalItems: any;
                itemsPerPage: number;
            };
        };
    }>;
    getUserBids(page: number, limit: number): Promise<{
        success: boolean;
        data: {
            bids: any;
            pagination: {
                currentPage: number;
                totalPages: number;
                totalItems: any;
                itemsPerPage: number;
            };
        };
    }>;
    purchaseCredits(listingId: string, body: {
        quantity: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            buyerId: string;
            sellerId: any;
            listingId: string;
            quantityPurchased: number;
            pricePerCredit: any;
            totalAmount: number;
            status: string;
            purchaseDate: Date;
        };
    }>;
    purchaseCreditsLegacy(listingId: string, body: {
        quantity: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            buyerId: string;
            sellerId: any;
            listingId: string;
            quantityPurchased: number;
            pricePerCredit: any;
            totalAmount: number;
            status: string;
            purchaseDate: Date;
        };
    }>;
    acceptBid(bidId: string): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    getMarketplaceStats(): Promise<{
        success: boolean;
        data: {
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
        };
    }>;
}
