export declare enum Currency {
    USD = "USD",
    EUR = "EUR",
    ETH = "ETH",
    USDC = "USDC"
}
export declare enum ListingType {
    FIXED_PRICE = "FIXED_PRICE",
    AUCTION = "AUCTION",
    BID_TO_EARN = "BID_TO_EARN"
}
export declare class CreateListingDto {
    tokenizedCreditId: string;
    listingType: ListingType;
    pricePerCredit: number;
    reservePrice?: number;
    currency: Currency;
    quantityAvailable: number;
    auctionEndDate?: string;
    autoExtend?: boolean;
    expiryDate?: string;
    listingMetadata?: any;
}
