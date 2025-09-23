import { PrismaService } from '../prisma/prisma.service';
export declare class UsersService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    create(createUserDto: any): Promise<{
        id: string;
        email: any;
        role: any;
        verificationStatus: string;
        verificationLevel: string;
        walletAddress: any;
        createdAt: Date;
    }>;
    findAll(page?: number, limit?: number, role?: any): Promise<{
        users: any[];
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: number;
            itemsPerPage: number;
            hasNextPage: boolean;
            hasPrevPage: boolean;
        };
    }>;
    findById(id: string): Promise<any>;
    findByIdForAuth(id: string): Promise<any>;
    findByEmail(email: string): Promise<any>;
    update(id: string, updateUserDto: any): Promise<any>;
    updateLastLogin(id: string): Promise<void>;
    updateWalletAddress(id: string, walletAddress: string): Promise<{
        id: string;
        email: string;
        walletAddress: string;
        updatedAt: Date;
    }>;
    deactivate(id: string): Promise<{
        id: string;
        email: string;
        isActive: boolean;
        updatedAt: Date;
    }>;
    activate(id: string): Promise<{
        id: string;
        email: string;
        isActive: boolean;
        updatedAt: Date;
    }>;
    getUserStats(): Promise<{
        totalUsers: number;
        activeUsers: number;
        verifiedUsers: number;
        usersByRole: {};
        recentRegistrations: number;
    }>;
    updateProfile(userId: string, updateData: any): Promise<any>;
    uploadDocument(userId: string, documentType: string, file: Express.Multer.File): Promise<{
        documentType: "identity" | "business_license" | "tax_certificate" | "bank_statement";
        documentUrl: string;
        user: any;
    }>;
}
