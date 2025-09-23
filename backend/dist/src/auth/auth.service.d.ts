import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
export declare class AuthService {
    private configService;
    private prisma;
    private jwtService;
    constructor(configService: ConfigService, prisma: PrismaService, jwtService: JwtService);
    register(registerDto: any): Promise<{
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
    }>;
    login(loginDto: any): Promise<{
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
    }>;
    validateUser(email: string, password: string): Promise<any>;
    refreshToken(userId: string): Promise<{
        accessToken: string;
        refreshToken: string;
        message: string;
    }>;
    logout(userId: string): Promise<{
        message: string;
    }>;
}
