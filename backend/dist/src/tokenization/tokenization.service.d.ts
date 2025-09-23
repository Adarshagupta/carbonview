import { RequestTokenizationDto } from './dto/request-tokenization.dto';
import { StorageService } from '../storage/storage.service';
import { BlockchainService } from '../blockchain/blockchain.service';
import { PrismaService } from '../prisma/prisma.service';
export interface TokenizationRequest {
    id: string;
    projectId: string;
    creditQuantity: number;
    tokenizationType: 'PARTIAL' | 'FULL';
    requestStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'IN_PROGRESS' | 'COMPLETED';
    requestedBy: string;
    approvedBy?: string;
    approvedDate?: Date;
    completedDate?: Date;
    rejectionReason?: string;
    supportingDocuments: string[];
    metadata?: any;
    createdDate: Date;
    lastUpdated: Date;
}
export interface TokenizedCredit {
    id: string;
    tokenizationRequestId: string;
    projectId: string;
    creditSerialNumber: string;
    tokenId: string;
    tokenContractAddress: string;
    tokenStandard: 'ERC-721' | 'ERC-1155';
    tokenMetadata: any;
    status: 'MINTED' | 'BURNED' | 'TRANSFERRED';
    mintedDate: Date;
    burnedDate?: Date;
    transferredDate?: Date;
    currentHolder: string;
    transactionHash?: string;
}
export interface TokenizationStats {
    totalRequests: number;
    pendingRequests: number;
    approvedRequests: number;
    rejectedRequests: number;
    completedRequests: number;
    totalTokensMinted: number;
    totalTokensBurned: number;
    totalTokensTransferred: number;
    totalCreditQuantity: number;
    averageTokenizationTime: number;
}
export declare class TokenizationService {
    private storageService;
    private blockchainService;
    private prisma;
    private readonly logger;
    constructor(storageService: StorageService, blockchainService: BlockchainService, prisma: PrismaService);
    requestTokenization(requestedBy: string, createDto: RequestTokenizationDto, supportingFiles?: Express.Multer.File[]): Promise<TokenizationRequest>;
    createTokenizationRequest(requestedBy: string, createDto: RequestTokenizationDto, supportingFiles?: Express.Multer.File[]): Promise<TokenizationRequest>;
    getTokenizationRequests(requestedBy?: string, page?: number, limit?: number, status?: string): Promise<{
        requests: any;
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: any;
            itemsPerPage: number;
        };
    }>;
    getTokenizationRequestById(requestId: string): Promise<TokenizationRequest>;
    approveTokenization(requestId: string, approvedBy: string, notes?: string): Promise<TokenizationRequest>;
    rejectTokenization(requestId: string, rejectedBy: string, reason: string): Promise<TokenizationRequest>;
    approveTokenizationRequest(requestId: string, approvedBy: string, notes?: string): Promise<TokenizationRequest>;
    rejectTokenizationRequest(requestId: string, rejectedBy: string, reason: string): Promise<TokenizationRequest>;
    processTokenization(requestId: string, tokenContractAddress: string, transactionHash: string, quantity?: number): Promise<TokenizedCredit[]>;
    getTokenizedCredits(holderId?: string, page?: number, limit?: number, projectId?: string, status?: string): Promise<{
        credits: any;
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: any;
            itemsPerPage: number;
        };
    }>;
    getTokenizedCreditById(creditId: string): Promise<TokenizedCredit>;
    transferToken(fromUserId: string, toUserId: string, creditId: string, transactionHash: string): Promise<TokenizedCredit>;
    getTokenizationStats(): Promise<TokenizationStats>;
}
