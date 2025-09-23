import { TokenizationService } from './tokenization.service';
import { RequestTokenizationDto } from './dto/request-tokenization.dto';
export declare class TokenizationController {
    private tokenizationService;
    constructor(tokenizationService: TokenizationService);
    requestTokenization(requestTokenizationDto: RequestTokenizationDto): Promise<{
        success: boolean;
        message: string;
        data: import("./tokenization.service").TokenizationRequest;
    }>;
    getTokenizationRequests(page: number, limit: number, userId?: string): Promise<{
        success: boolean;
        data: {
            requests: any;
            pagination: {
                currentPage: number;
                totalPages: number;
                totalItems: any;
                itemsPerPage: number;
            };
        };
    }>;
    approveTokenization(requestId: string, body: {
        approvalNotes?: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./tokenization.service").TokenizationRequest;
    }>;
    rejectTokenization(requestId: string, body: {
        rejectionReason: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./tokenization.service").TokenizationRequest;
    }>;
    getTokenizedCredits(page: number, limit: number, userId?: string): Promise<{
        success: boolean;
        data: {
            credits: any;
            pagination: {
                currentPage: number;
                totalPages: number;
                totalItems: any;
                itemsPerPage: number;
            };
        };
    }>;
    getTokenizedCreditById(creditId: string): Promise<{
        success: boolean;
        data: import("./tokenization.service").TokenizedCredit;
    }>;
    transferToken(body: {
        toAddress: string;
        tokenId: string;
        quantity: number;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./tokenization.service").TokenizedCredit;
    }>;
    getTokenizationStats(): Promise<{
        success: boolean;
        data: import("./tokenization.service").TokenizationStats;
    }>;
}
