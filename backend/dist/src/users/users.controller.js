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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const passport_1 = require("@nestjs/passport");
var UserRole;
(function (UserRole) {
    UserRole["PROJECT_DEVELOPER"] = "PROJECT_DEVELOPER";
    UserRole["COMPANY_BUYER"] = "COMPANY_BUYER";
    UserRole["AUDITOR"] = "AUDITOR";
    UserRole["PLATFORM_ADMIN"] = "PLATFORM_ADMIN";
    UserRole["REGISTRY_INTEGRATOR"] = "REGISTRY_INTEGRATOR";
    UserRole["VERIFICATION_OFFICER"] = "VERIFICATION_OFFICER";
})(UserRole || (UserRole = {}));
const users_service_1 = require("./users.service");
const update_user_dto_1 = require("./dto/update-user.dto");
let UsersController = class UsersController {
    constructor(usersService) {
        this.usersService = usersService;
    }
    async findAll(page, limit, role) {
        const result = await this.usersService.findAll(page, limit, role);
        return {
            success: true,
            data: result,
        };
    }
    async getCurrentUser(req) {
        const user = await this.usersService.findById(req.user.id);
        const { passwordHash, ...userProfile } = user;
        return {
            success: true,
            data: userProfile,
        };
    }
    async getUserStats() {
        const stats = await this.usersService.getUserStats();
        return {
            success: true,
            data: stats,
        };
    }
    async findOne(id) {
        const user = await this.usersService.findById(id);
        const { passwordHash, ...userData } = user;
        return {
            success: true,
            data: userData,
        };
    }
    async updateCurrentUser(req, updateUserDto) {
        const user = await this.usersService.update(req.user.id, updateUserDto);
        return {
            success: true,
            message: 'User info updated successfully',
            data: user,
        };
    }
    async update(id, updateUserDto) {
        const user = await this.usersService.update(id, updateUserDto);
        return {
            success: true,
            message: 'User updated successfully',
            data: user,
        };
    }
    async updateWallet(id, walletAddress, req) {
        if (id !== req.user.id && req.user.role !== UserRole.PLATFORM_ADMIN) {
            throw new Error('Forbidden');
        }
        const user = await this.usersService.updateWalletAddress(id, walletAddress);
        return {
            success: true,
            message: 'Wallet address updated successfully',
            data: user,
        };
    }
    async deactivate(id) {
        const user = await this.usersService.deactivate(id);
        return {
            success: true,
            message: 'User deactivated successfully',
            data: user,
        };
    }
    async activate(id) {
        const user = await this.usersService.activate(id);
        return {
            success: true,
            message: 'User activated successfully',
            data: user,
        };
    }
    async getProfile(req) {
        try {
            const user = await this.usersService.findById(req.user.id);
            return {
                success: true,
                data: user,
            };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException && req.user?.email) {
                const byEmail = await this.usersService.findByEmail(req.user.email);
                if (byEmail) {
                    return {
                        success: true,
                        data: byEmail,
                    };
                }
            }
            throw error;
        }
    }
    async updateProfile(req, updateData) {
        const user = await this.usersService.updateProfile(req.user.id, updateData);
        return {
            success: true,
            message: 'Profile updated successfully',
            data: user,
        };
    }
    async uploadDocument(req, file, documentType) {
        const result = await this.usersService.uploadDocument(req.user.id, documentType, file);
        return {
            success: true,
            message: 'Document uploaded successfully',
            data: result,
        };
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Get all users',
        description: 'Retrieve paginated list of users (Admin only)',
    }),
    (0, swagger_1.ApiQuery)({
        name: 'page',
        required: false,
        type: Number,
        description: 'Page number',
        example: 1,
    }),
    (0, swagger_1.ApiQuery)({
        name: 'limit',
        required: false,
        type: Number,
        description: 'Items per page',
        example: 10,
    }),
    (0, swagger_1.ApiQuery)({
        name: 'role',
        required: false,
        enum: UserRole,
        description: 'Filter by user role',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Users retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        users: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    email: { type: 'string' },
                                    role: { type: 'string' },
                                    verificationStatus: { type: 'string' },
                                    verificationLevel: { type: 'string' },
                                    walletAddress: { type: 'string', nullable: true },
                                    lastLoginAt: { type: 'string', format: 'date-time', nullable: true },
                                    createdAt: { type: 'string', format: 'date-time' },
                                    updatedAt: { type: 'string', format: 'date-time' },
                                },
                            },
                        },
                        pagination: {
                            type: 'object',
                            properties: {
                                currentPage: { type: 'number' },
                                totalPages: { type: 'number' },
                                totalItems: { type: 'number' },
                                itemsPerPage: { type: 'number' },
                                hasNextPage: { type: 'boolean' },
                                hasPrevPage: { type: 'boolean' },
                            },
                        },
                    },
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.FORBIDDEN,
        description: 'Insufficient permissions',
    }),
    __param(0, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(10), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get current user info',
        description: 'Retrieve the authenticated user basic info',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'User info retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        email: { type: 'string' },
                        role: { type: 'string' },
                        verificationStatus: { type: 'string' },
                        verificationLevel: { type: 'string' },
                        walletAddress: { type: 'string', nullable: true },
                        companyDetails: { type: 'object', nullable: true },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getCurrentUser", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get user statistics',
        description: 'Retrieve platform user statistics (Admin only)',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'User statistics retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        totalUsers: { type: 'number', example: 1250 },
                        activeUsers: { type: 'number', example: 1180 },
                        verifiedUsers: { type: 'number', example: 980 },
                        usersByRole: {
                            type: 'object',
                            properties: {
                                PROJECT_DEVELOPER: { type: 'number', example: 450 },
                                COMPANY_BUYER: { type: 'number', example: 600 },
                                AUDITOR: { type: 'number', example: 15 },
                                PLATFORM_ADMIN: { type: 'number', example: 5 },
                            },
                        },
                        recentRegistrations: { type: 'number', example: 85 },
                    },
                },
            },
        },
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getUserStats", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get user by ID',
        description: 'Retrieve specific user by ID (Admin only)',
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'User ID',
        example: 'uuid',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'User retrieved successfully',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.NOT_FOUND,
        description: 'User not found',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.FORBIDDEN,
        description: 'Insufficient permissions',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)('me'),
    (0, swagger_1.ApiOperation)({
        summary: 'Update current user basic info',
        description: 'Update the authenticated user basic info',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'User info updated successfully',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.BAD_REQUEST,
        description: 'Invalid input data',
    }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_user_dto_1.UpdateUserDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateCurrentUser", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Update user by ID',
        description: 'Update specific user by ID (Admin only)',
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'User ID',
        example: 'uuid',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'User updated successfully',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.NOT_FOUND,
        description: 'User not found',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.FORBIDDEN,
        description: 'Insufficient permissions',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_user_dto_1.UpdateUserDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "update", null);
__decorate([
    (0, common_1.Put)(':id/wallet'),
    (0, swagger_1.ApiOperation)({
        summary: 'Update wallet address',
        description: 'Update user wallet address',
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'User ID',
        example: 'uuid',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Wallet address updated successfully',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('walletAddress')),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateWallet", null);
__decorate([
    (0, common_1.Delete)(':id/deactivate'),
    (0, swagger_1.ApiOperation)({
        summary: 'Deactivate user',
        description: 'Deactivate user account (Admin only)',
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'User ID',
        example: 'uuid',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'User deactivated successfully',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.NOT_FOUND,
        description: 'User not found',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.FORBIDDEN,
        description: 'Insufficient permissions',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "deactivate", null);
__decorate([
    (0, common_1.Put)(':id/activate'),
    (0, swagger_1.ApiOperation)({
        summary: 'Activate user',
        description: 'Activate user account (Admin only)',
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'User ID',
        example: 'uuid',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'User activated successfully',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.NOT_FOUND,
        description: 'User not found',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.FORBIDDEN,
        description: 'Insufficient permissions',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "activate", null);
__decorate([
    (0, common_1.Get)('profile'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get current user profile',
        description: 'Get the profile information of the currently authenticated user',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Profile retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        email: { type: 'string' },
                        role: { type: 'string' },
                        walletAddress: { type: 'string' },
                        verificationStatus: { type: 'string' },
                        verificationLevel: { type: 'string' },
                        isActive: { type: 'boolean' },
                        companyName: { type: 'string' },
                        contactPerson: { type: 'string' },
                        phoneNumber: { type: 'string' },
                        address: { type: 'string' },
                        country: { type: 'string' },
                        website: { type: 'string' },
                        description: { type: 'string' },
                        certifications: { type: 'array', items: { type: 'string' } },
                        specializations: { type: 'array', items: { type: 'string' } },
                        auditExperience: { type: 'number' },
                        projectsCompleted: { type: 'number' },
                        creditsRetired: { type: 'number' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Put)('profile'),
    (0, swagger_1.ApiOperation)({
        summary: 'Update current user profile',
        description: 'Update the profile information of the currently authenticated user',
    }),
    (0, swagger_1.ApiBody)({
        description: 'Profile update data',
        schema: {
            type: 'object',
            properties: {
                companyName: { type: 'string', example: 'Green Energy Corp' },
                contactPerson: { type: 'string', example: 'John Doe' },
                phoneNumber: { type: 'string', example: '+1-555-0123' },
                address: { type: 'string', example: '123 Green St, Eco City' },
                country: { type: 'string', example: 'United States' },
                website: { type: 'string', example: 'https://greenenergy.com' },
                description: { type: 'string', example: 'Leading renewable energy company' },
                walletAddress: { type: 'string', example: '0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1' },
                certifications: { type: 'array', items: { type: 'string' } },
                specializations: { type: 'array', items: { type: 'string' } },
                auditExperience: { type: 'number', example: 5 },
                projectsCompleted: { type: 'number', example: 25 },
                creditsRetired: { type: 'number', example: 1000 },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Profile updated successfully',
    }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateProfile", null);
__decorate([
    (0, common_1.Post)('profile/upload-document'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('document')),
    (0, swagger_1.ApiOperation)({
        summary: 'Upload verification document',
        description: 'Upload a verification document for the current user',
    }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        description: 'Document upload',
        schema: {
            type: 'object',
            properties: {
                document: {
                    type: 'string',
                    format: 'binary',
                    description: 'Document file to upload',
                },
                documentType: {
                    type: 'string',
                    enum: ['identity', 'business_license', 'tax_certificate', 'bank_statement'],
                    description: 'Type of document being uploaded',
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Document uploaded successfully',
    }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.UploadedFile)()),
    __param(2, (0, common_1.Body)('documentType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "uploadDocument", null);
exports.UsersController = UsersController = __decorate([
    (0, swagger_1.ApiTags)('Users'),
    (0, common_1.Controller)('users'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [users_service_1.UsersService])
], UsersController);
//# sourceMappingURL=users.controller.js.map