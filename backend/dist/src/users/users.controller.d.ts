declare enum UserRole {
    PROJECT_DEVELOPER = "PROJECT_DEVELOPER",
    COMPANY_BUYER = "COMPANY_BUYER",
    AUDITOR = "AUDITOR",
    PLATFORM_ADMIN = "PLATFORM_ADMIN",
    REGISTRY_INTEGRATOR = "REGISTRY_INTEGRATOR",
    VERIFICATION_OFFICER = "VERIFICATION_OFFICER"
}
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    findAll(page: number, limit: number, role?: UserRole): Promise<{
        success: boolean;
        data: {
            users: any[];
            pagination: {
                currentPage: number;
                totalPages: number;
                totalItems: number;
                itemsPerPage: number;
                hasNextPage: boolean;
                hasPrevPage: boolean;
            };
        };
    }>;
    getCurrentUser(req: any): Promise<{
        success: boolean;
        data: any;
    }>;
    getUserStats(): Promise<{
        success: boolean;
        data: {
            totalUsers: number;
            activeUsers: number;
            verifiedUsers: number;
            usersByRole: {};
            recentRegistrations: number;
        };
    }>;
    findOne(id: string): Promise<{
        success: boolean;
        data: any;
    }>;
    updateCurrentUser(req: any, updateUserDto: UpdateUserDto): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    updateWallet(id: string, walletAddress: string, req: any): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            email: string;
            walletAddress: string;
            updatedAt: Date;
        };
    }>;
    deactivate(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            email: string;
            isActive: boolean;
            updatedAt: Date;
        };
    }>;
    activate(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            email: string;
            isActive: boolean;
            updatedAt: Date;
        };
    }>;
    getProfile(req: any): Promise<{
        success: boolean;
        data: any;
    }>;
    updateProfile(req: any, updateData: any): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    uploadDocument(req: any, file: Express.Multer.File, documentType: string): Promise<{
        success: boolean;
        message: string;
        data: {
            documentType: "identity" | "business_license" | "tax_certificate" | "bank_statement";
            documentUrl: string;
            user: any;
        };
    }>;
}
export {};
