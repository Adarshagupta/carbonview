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
var UsersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let UsersService = UsersService_1 = class UsersService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(UsersService_1.name);
    }
    async create(createUserDto) {
        return {
            id: 'mock-user-id',
            email: createUserDto.email,
            role: createUserDto.role,
            verificationStatus: 'UNVERIFIED',
            verificationLevel: 'BASIC',
            walletAddress: null,
            createdAt: new Date(),
        };
    }
    async findAll(page = 1, limit = 10, role) {
        return {
            users: [],
            pagination: {
                currentPage: page,
                totalPages: 0,
                totalItems: 0,
                itemsPerPage: limit,
                hasNextPage: false,
                hasPrevPage: false,
            },
        };
    }
    async findById(id) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { id },
                select: {
                    id: true,
                    email: true,
                    role: true,
                    walletAddress: true,
                    verificationStatus: true,
                    verificationLevel: true,
                    isActive: true,
                    lastLoginAt: true,
                    createdAt: true,
                    updatedAt: true,
                    companyName: true,
                    contactPerson: true,
                    phoneNumber: true,
                    address: true,
                    country: true,
                    website: true,
                    description: true,
                    certifications: true,
                    specializations: true,
                    auditExperience: true,
                    projectsCompleted: true,
                    creditsRetired: true,
                    identityDocument: true,
                    businessLicense: true,
                    taxCertificate: true,
                    bankStatement: true,
                },
            });
            if (!user) {
                throw new common_1.NotFoundException('User not found');
            }
            const parsedUser = {
                ...user,
                certifications: user.certifications ? JSON.parse(user.certifications) : [],
                specializations: user.specializations ? JSON.parse(user.specializations) : [],
            };
            return parsedUser;
        }
        catch (error) {
            this.logger.error('Error finding user by ID:', error);
            throw error;
        }
    }
    async findByIdForAuth(id) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { id },
                select: {
                    id: true,
                    email: true,
                    role: true,
                    verificationStatus: true,
                    verificationLevel: true,
                    isActive: true,
                },
            });
            return user || null;
        }
        catch (error) {
            this.logger.error('Error finding user by ID for auth:', error);
            return null;
        }
    }
    async findByEmail(email) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { email },
                select: {
                    id: true,
                    email: true,
                    passwordHash: true,
                    role: true,
                    walletAddress: true,
                    verificationStatus: true,
                    verificationLevel: true,
                    isActive: true,
                    lastLoginAt: true,
                    createdAt: true,
                    updatedAt: true,
                    companyName: true,
                    contactPerson: true,
                    phoneNumber: true,
                    address: true,
                    country: true,
                    website: true,
                    description: true,
                    certifications: true,
                    specializations: true,
                    auditExperience: true,
                    projectsCompleted: true,
                    creditsRetired: true,
                },
            });
            if (!user) {
                return null;
            }
            const parsedUser = {
                ...user,
                certifications: user.certifications ? JSON.parse(user.certifications) : [],
                specializations: user.specializations ? JSON.parse(user.specializations) : [],
            };
            return parsedUser;
        }
        catch (error) {
            this.logger.error('Error finding user by email:', error);
            throw error;
        }
    }
    async update(id, updateUserDto) {
        try {
            const updatedUser = await this.prisma.user.update({
                where: { id },
                data: updateUserDto,
                select: {
                    id: true,
                    email: true,
                    role: true,
                    walletAddress: true,
                    verificationStatus: true,
                    verificationLevel: true,
                    isActive: true,
                    lastLoginAt: true,
                    createdAt: true,
                    updatedAt: true,
                    companyName: true,
                    contactPerson: true,
                    phoneNumber: true,
                    address: true,
                    country: true,
                    website: true,
                    description: true,
                    certifications: true,
                    specializations: true,
                    auditExperience: true,
                    projectsCompleted: true,
                    creditsRetired: true,
                },
            });
            const parsedUser = {
                ...updatedUser,
                certifications: updatedUser.certifications ? JSON.parse(updatedUser.certifications) : [],
                specializations: updatedUser.specializations ? JSON.parse(updatedUser.specializations) : [],
            };
            return parsedUser;
        }
        catch (error) {
            this.logger.error('Error updating user:', error);
            throw error;
        }
    }
    async updateLastLogin(id) {
    }
    async updateWalletAddress(id, walletAddress) {
        return {
            id,
            email: 'mock@example.com',
            walletAddress,
            updatedAt: new Date(),
        };
    }
    async deactivate(id) {
        return {
            id,
            email: 'mock@example.com',
            isActive: false,
            updatedAt: new Date(),
        };
    }
    async activate(id) {
        return {
            id,
            email: 'mock@example.com',
            isActive: true,
            updatedAt: new Date(),
        };
    }
    async getUserStats() {
        return {
            totalUsers: 0,
            activeUsers: 0,
            verifiedUsers: 0,
            usersByRole: {},
            recentRegistrations: 0,
        };
    }
    async updateProfile(userId, updateData) {
        try {
            const updateFields = {
                ...updateData,
            };
            if (updateData.certifications) {
                updateFields.certifications = JSON.stringify(updateData.certifications);
            }
            if (updateData.specializations) {
                updateFields.specializations = JSON.stringify(updateData.specializations);
            }
            const updatedUser = await this.prisma.user.update({
                where: { id: userId },
                data: updateFields,
                select: {
                    id: true,
                    email: true,
                    role: true,
                    walletAddress: true,
                    verificationStatus: true,
                    verificationLevel: true,
                    isActive: true,
                    lastLoginAt: true,
                    createdAt: true,
                    updatedAt: true,
                    companyName: true,
                    contactPerson: true,
                    phoneNumber: true,
                    address: true,
                    country: true,
                    website: true,
                    description: true,
                    certifications: true,
                    specializations: true,
                    auditExperience: true,
                    projectsCompleted: true,
                    creditsRetired: true,
                    identityDocument: true,
                    businessLicense: true,
                    taxCertificate: true,
                    bankStatement: true,
                },
            });
            const parsedUser = {
                ...updatedUser,
                certifications: updatedUser.certifications ? JSON.parse(updatedUser.certifications) : [],
                specializations: updatedUser.specializations ? JSON.parse(updatedUser.specializations) : [],
            };
            return parsedUser;
        }
        catch (error) {
            this.logger.error('Error updating user profile:', error);
            throw error;
        }
    }
    async uploadDocument(userId, documentType, file) {
        try {
            const documentUrl = `/uploads/documents/${file.filename}`;
            const updateFields = {};
            switch (documentType) {
                case 'identity':
                    updateFields.identityDocument = documentUrl;
                    break;
                case 'business_license':
                    updateFields.businessLicense = documentUrl;
                    break;
                case 'tax_certificate':
                    updateFields.taxCertificate = documentUrl;
                    break;
                case 'bank_statement':
                    updateFields.bankStatement = documentUrl;
                    break;
                default:
                    throw new Error('Invalid document type');
            }
            const updatedUser = await this.prisma.user.update({
                where: { id: userId },
                data: updateFields,
                select: {
                    id: true,
                    email: true,
                    identityDocument: true,
                    businessLicense: true,
                    taxCertificate: true,
                    bankStatement: true,
                },
            });
            return {
                documentType,
                documentUrl,
                user: updatedUser,
            };
        }
        catch (error) {
            this.logger.error('Error uploading document:', error);
            throw error;
        }
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = UsersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map