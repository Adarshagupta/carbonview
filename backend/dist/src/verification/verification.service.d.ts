export declare class VerificationService {
    submitIdentityVerification(userId: string, documents: any[]): Promise<{
        id: string;
        userId: string;
        status: string;
        message: string;
    }>;
    submitBusinessVerification(userId: string, businessData: any): Promise<{
        id: string;
        userId: string;
        status: string;
        message: string;
    }>;
    getVerificationStatus(userId: string): Promise<{
        identityVerification: string;
        businessVerification: string;
        overallStatus: string;
        message: string;
    }>;
    getVerificationStats(): Promise<{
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
    }>;
}
