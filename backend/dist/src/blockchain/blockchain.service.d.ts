import { ConfigService } from '@nestjs/config';
export declare class BlockchainService {
    private configService;
    private readonly logger;
    private provider;
    private wallet;
    private contract;
    constructor(configService: ConfigService);
    private initializeBlockchain;
    mintCredits(to: string, tokenId: string, amount: string, registryId: string, metadataURI: string): Promise<{
        txHash: string;
        tokenId: string;
    }>;
    burnCredits(from: string, tokenId: string, amount: string, reason: string): Promise<{
        txHash: string;
    }>;
    getBalance(account: string, tokenId: string): Promise<string>;
    transferCredits(from: string, to: string, tokenId: string, amount: string): Promise<{
        txHash: string;
    }>;
    getTokenMetadata(tokenId: string): Promise<string>;
    isTokenRetired(tokenId: string): Promise<boolean>;
    getTotalSupply(tokenId: string): Promise<string>;
    getTransactionReceipt(txHash: string): Promise<any>;
    getCurrentGasPrice(): Promise<string>;
    estimateGas(method: string, params: any[]): Promise<string>;
}
