import { BlockchainService } from './blockchain.service';
export declare class BlockchainTestController {
    private blockchainService;
    constructor(blockchainService: BlockchainService);
    getBlockchainStatus(): Promise<{
        success: boolean;
        data: {
            connected: boolean;
            network: string;
            contractAddress: string;
            walletBalance: string;
            gasPrice: string;
            message: string;
            error?: undefined;
        };
    } | {
        success: boolean;
        data: {
            connected: boolean;
            error: any;
            message: string;
            network?: undefined;
            contractAddress?: undefined;
            walletBalance?: undefined;
            gasPrice?: undefined;
        };
    }>;
    testMintCredits(): Promise<{
        success: boolean;
        data: {
            txHash: string;
            tokenId: string;
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        message: string;
        data?: undefined;
    }>;
    testBurnCredits(): Promise<{
        success: boolean;
        data: {
            txHash: string;
        };
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        message: string;
        data?: undefined;
    }>;
}
