"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = require("bcryptjs");
const jwt_1 = require("@nestjs/jwt");
let AuthService = class AuthService {
    constructor(configService, prisma, jwtService) {
        this.configService = configService;
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async register(registerDto) {
        try {
            const normalizedEmail = (registerDto.email || '').trim().toLowerCase();
            const existingUser = await this.prisma.user.findUnique({
                where: { email: normalizedEmail },
            });
            if (existingUser) {
                throw new common_1.ConflictException('User with this email already exists');
            }
            const saltRounds = this.configService.get('security.bcryptSaltRounds', 12);
            const passwordHash = await bcrypt.hash(registerDto.password, saltRounds);
            const user = await this.prisma.user.create({
                data: {
                    email: normalizedEmail,
                    passwordHash,
                    role: registerDto.role || 'PROJECT_DEVELOPER',
                    verificationStatus: 'UNVERIFIED',
                    verificationLevel: 'BASIC',
                },
                select: {
                    id: true,
                    email: true,
                    role: true,
                    verificationStatus: true,
                    verificationLevel: true,
                    walletAddress: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });
            const payload = { sub: user.id, email: user.email, role: user.role };
            const accessToken = this.jwtService.sign(payload);
            const refreshToken = this.jwtService.sign(payload, {
                expiresIn: this.configService.get('jwt.refreshExpiresIn', '30d')
            });
            return {
                user,
                accessToken,
                refreshToken,
                message: 'User registered successfully',
            };
        }
        catch (error) {
            if (error instanceof common_1.ConflictException) {
                throw error;
            }
            throw new Error('Registration failed: ' + error.message);
        }
    }
    async login(loginDto) {
        try {
            const normalizedEmail = (loginDto.email || '').trim().toLowerCase();
            const user = await this.prisma.user.findUnique({
                where: { email: normalizedEmail },
                select: {
                    id: true,
                    email: true,
                    passwordHash: true,
                    role: true,
                    verificationStatus: true,
                    verificationLevel: true,
                    walletAddress: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });
            if (!user) {
                throw new common_1.UnauthorizedException('Invalid credentials');
            }
            if (!user.isActive) {
                throw new common_1.UnauthorizedException('Account is deactivated');
            }
            const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);
            if (!isPasswordValid) {
                throw new common_1.UnauthorizedException('Invalid credentials');
            }
            await this.prisma.user.update({
                where: { id: user.id },
                data: { lastLoginAt: new Date() },
            });
            const { passwordHash, ...userWithoutPassword } = user;
            const payload = { sub: user.id, email: user.email, role: user.role };
            const accessToken = this.jwtService.sign(payload);
            const refreshToken = this.jwtService.sign(payload, {
                expiresIn: this.configService.get('jwt.refreshExpiresIn', '30d')
            });
            return {
                user: userWithoutPassword,
                accessToken,
                refreshToken,
                message: 'Login successful',
            };
        }
        catch (error) {
            if (error instanceof common_1.UnauthorizedException) {
                throw error;
            }
            throw new Error('Login failed: ' + error.message);
        }
    }
    async validateUser(email, password) {
        try {
            const normalizedEmail = (email || '').trim().toLowerCase();
            const user = await this.prisma.user.findUnique({
                where: { email: normalizedEmail },
                select: {
                    id: true,
                    email: true,
                    passwordHash: true,
                    role: true,
                    isActive: true,
                },
            });
            if (!user || !user.isActive) {
                return null;
            }
            const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
            if (!isPasswordValid) {
                return null;
            }
            return {
                id: user.id,
                email: user.email,
                role: user.role,
            };
        }
        catch (error) {
            return null;
        }
    }
    async refreshToken(userId) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    email: true,
                    role: true,
                    isActive: true,
                },
            });
            if (!user || !user.isActive) {
                throw new common_1.UnauthorizedException('User not found or inactive');
            }
            const payload = { sub: user.id, email: user.email, role: user.role };
            const accessToken = this.jwtService.sign(payload);
            const refreshToken = this.jwtService.sign(payload, {
                expiresIn: this.configService.get('jwt.refreshExpiresIn', '30d')
            });
            return {
                accessToken,
                refreshToken,
                message: 'Token refreshed successfully',
            };
        }
        catch (error) {
            throw new common_1.UnauthorizedException('Token refresh failed');
        }
    }
    async logout(userId) {
        return {
            message: 'Logged out successfully',
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map