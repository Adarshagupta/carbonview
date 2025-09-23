import { AuthService } from './auth.service';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    register(registerDto: any): Promise<{
        success: boolean;
        message: string;
        data: {
            user: {
                id: string;
                email: string;
                role: string;
                walletAddress: string;
                verificationStatus: string;
                verificationLevel: string;
                createdAt: Date;
                updatedAt: Date;
            };
            accessToken: string;
            refreshToken: string;
            message: string;
        };
    }>;
    login(loginDto: any): Promise<{
        success: boolean;
        message: string;
        data: {
            user: {
                id: string;
                email: string;
                role: string;
                walletAddress: string;
                verificationStatus: string;
                verificationLevel: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
            };
            accessToken: string;
            refreshToken: string;
            message: string;
        };
    }>;
    logout(): Promise<{
        message: string;
        success: boolean;
    }>;
}
