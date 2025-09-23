import { ConfigService } from '@nestjs/config';
export declare class StorageService {
    private configService;
    private readonly logger;
    constructor(configService: ConfigService);
    uploadFile(file: Express.Multer.File, metadata?: any): Promise<{
        hash: string;
        url: string;
    }>;
    uploadJSON(data: any, filename?: string): Promise<{
        hash: string;
        url: string;
    }>;
    getFile(hash: string): Promise<any>;
    unpinFile(hash: string): Promise<void>;
    listPinnedFiles(): Promise<any>;
}
