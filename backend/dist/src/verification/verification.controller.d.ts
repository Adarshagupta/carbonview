import { VerificationService } from './verification.service';
export declare class VerificationController {
    private verificationService;
    constructor(verificationService: VerificationService);
    submitIdentityVerification(body: any, files: Express.Multer.File[]): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            userId: string;
            status: string;
            message: string;
        };
    }>;
    submitBusinessVerification(businessData: any): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            userId: string;
            status: string;
            message: string;
        };
    }>;
    getVerificationStatus(): Promise<{
        success: boolean;
        message: string;
        data: {
            identityVerification: string;
            businessVerification: string;
            overallStatus: string;
            message: string;
        };
    }>;
    getVerificationStats(): Promise<{
        success: boolean;
        data: {
            totalVerifications: number;
            pendingVerifications: number;
            completedVerifications: number;
            verificationsByLevel: {
                BASIC: number;
                ENHANCED: number;
                PREMIUM: number;
            };
            verificationsByStatus: {
                PENDING: number;
                VERIFIED: number;
                REJECTED: number;
                SUSPENDED: number;
            };
            averageProcessingTime: number;
            recentActivity: {
                id: string;
                type: string;
                status: string;
                date: Date;
                userEmail: string;
            }[];
        };
    }>;
}
