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
exports.TokenizationController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const tokenization_service_1 = require("./tokenization.service");
const request_tokenization_dto_1 = require("./dto/request-tokenization.dto");
let TokenizationController = class TokenizationController {
    constructor(tokenizationService) {
        this.tokenizationService = tokenizationService;
    }
    async requestTokenization(requestTokenizationDto) {
        const result = await this.tokenizationService.requestTokenization('mock-user-id', requestTokenizationDto);
        return {
            success: true,
            message: 'Tokenization request submitted successfully',
            data: result,
        };
    }
    async getTokenizationRequests(page, limit, userId) {
        const result = await this.tokenizationService.getTokenizationRequests(userId, page, limit);
        return {
            success: true,
            data: result,
        };
    }
    async approveTokenization(requestId, body) {
        const result = await this.tokenizationService.approveTokenization('mock-admin-id', requestId, body.approvalNotes);
        return {
            success: true,
            message: 'Tokenization request approved and minting initiated',
            data: result,
        };
    }
    async rejectTokenization(requestId, body) {
        const result = await this.tokenizationService.rejectTokenization('mock-admin-id', requestId, body.rejectionReason);
        return {
            success: true,
            message: 'Tokenization request rejected',
            data: result,
        };
    }
    async getTokenizedCredits(page, limit, userId) {
        const result = await this.tokenizationService.getTokenizedCredits(userId, page, limit);
        return {
            success: true,
            data: result,
        };
    }
    async getTokenizedCreditById(creditId) {
        const result = await this.tokenizationService.getTokenizedCreditById(creditId);
        return {
            success: true,
            data: result,
        };
    }
    async transferToken(body) {
        const result = await this.tokenizationService.transferToken('mock-user-id', body.toAddress, body.tokenId, 'mock-transaction-hash');
        return {
            success: true,
            message: 'Token transfer initiated successfully',
            data: result,
        };
    }
    async getTokenizationStats() {
        const stats = await this.tokenizationService.getTokenizationStats();
        return {
            success: true,
            data: stats,
        };
    }
};
exports.TokenizationController = TokenizationController;
__decorate([
    (0, common_1.Post)('request'),
    (0, swagger_1.ApiOperation)({
        summary: 'Request credit tokenization',
        description: 'Submit a request to tokenize registry credits into blockchain tokens',
    }),
    (0, swagger_1.ApiBody)({
        description: 'Tokenization request details',
        schema: {
            type: 'object',
            properties: {
                registryProjectId: { type: 'string', example: 'uuid' },
                quantityToTokenize: { type: 'number', example: 50000 },
                registryCreditSerialNumbers: {
                    type: 'array',
                    items: { type: 'string' },
                    example: ['VCS-001-2024-001', 'VCS-001-2024-002'],
                },
                recipientAddress: {
                    type: 'string',
                    example: '0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1'
                },
                metadata: { type: 'object' },
            },
            required: ['registryProjectId', 'quantityToTokenize', 'registryCreditSerialNumbers', 'recipientAddress'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
        description: 'Tokenization request submitted successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Tokenization request submitted successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        registryProjectId: { type: 'string' },
                        quantityToTokenize: { type: 'number' },
                        recipientAddress: { type: 'string' },
                        status: { type: 'string', example: 'PENDING' },
                        createdAt: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [request_tokenization_dto_1.RequestTokenizationDto]),
    __metadata("design:returntype", Promise)
], TokenizationController.prototype, "requestTokenization", null);
__decorate([
    (0, common_1.Get)('requests'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get tokenization requests',
        description: 'Retrieve tokenization requests with optional user filtering',
    }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, example: 1 }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, example: 10 }),
    (0, swagger_1.ApiQuery)({ name: 'userId', required: false, type: String, description: 'Filter by user ID' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Tokenization requests retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        requests: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    registryProjectId: { type: 'string' },
                                    quantityToTokenize: { type: 'number' },
                                    recipientAddress: { type: 'string' },
                                    status: { type: 'string' },
                                    approvedBy: { type: 'string' },
                                    rejectionReason: { type: 'string' },
                                    tokenId: { type: 'string' },
                                    mintTransactionHash: { type: 'string' },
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
                            },
                        },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(10), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String]),
    __metadata("design:returntype", Promise)
], TokenizationController.prototype, "getTokenizationRequests", null);
__decorate([
    (0, common_1.Put)('requests/:requestId/approve'),
    (0, swagger_1.ApiOperation)({
        summary: 'Approve tokenization request',
        description: 'Approve a tokenization request and initiate minting process (Admin only)',
    }),
    (0, swagger_1.ApiParam)({ name: 'requestId', description: 'Request ID', example: 'tkn_abc123' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                approvalNotes: { type: 'string', example: 'All documents verified and approved' },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Tokenization request approved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Tokenization request approved and minting initiated' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        status: { type: 'string', example: 'APPROVED' },
                        approvedBy: { type: 'string' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('requestId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TokenizationController.prototype, "approveTokenization", null);
__decorate([
    (0, common_1.Put)('requests/:requestId/reject'),
    (0, swagger_1.ApiOperation)({
        summary: 'Reject tokenization request',
        description: 'Reject a tokenization request with reason (Admin only)',
    }),
    (0, swagger_1.ApiParam)({ name: 'requestId', description: 'Request ID', example: 'tkn_abc123' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                rejectionReason: {
                    type: 'string',
                    example: 'Insufficient documentation or registry verification failed'
                },
            },
            required: ['rejectionReason'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Tokenization request rejected',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Tokenization request rejected' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        status: { type: 'string', example: 'REJECTED' },
                        rejectionReason: { type: 'string' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('requestId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TokenizationController.prototype, "rejectTokenization", null);
__decorate([
    (0, common_1.Get)('tokens'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get tokenized credits',
        description: 'Retrieve tokenized carbon credits with optional user filtering',
    }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, example: 1 }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, example: 10 }),
    (0, swagger_1.ApiQuery)({ name: 'userId', required: false, type: String, description: 'Filter by owner ID' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Tokenized credits retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        credits: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    tokenId: { type: 'string' },
                                    tokenContractAddress: { type: 'string' },
                                    registryProjectId: { type: 'string' },
                                    tokenQuantity: { type: 'number' },
                                    currentOwnerId: { type: 'string' },
                                    status: { type: 'string' },
                                    mintTransactionHash: { type: 'string' },
                                    metadataIpfsHash: { type: 'string' },
                                    mintDate: { type: 'string', format: 'date-time' },
                                },
                            },
                        },
                        pagination: { type: 'object' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(10), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String]),
    __metadata("design:returntype", Promise)
], TokenizationController.prototype, "getTokenizedCredits", null);
__decorate([
    (0, common_1.Get)('tokens/:creditId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get tokenized credit details',
        description: 'Retrieve detailed information about a specific tokenized credit',
    }),
    (0, swagger_1.ApiParam)({ name: 'creditId', description: 'Tokenized credit ID', example: 'tkn_xyz789' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Tokenized credit details retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        tokenId: { type: 'string' },
                        tokenContractAddress: { type: 'string' },
                        registryProjectId: { type: 'string' },
                        registryCreditSerialNumbers: {
                            type: 'array',
                            items: { type: 'string' },
                        },
                        tokenQuantity: { type: 'number' },
                        currentOwnerId: { type: 'string' },
                        status: { type: 'string' },
                        mintTransactionHash: { type: 'string' },
                        metadataIpfsHash: { type: 'string' },
                        mintDate: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('creditId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TokenizationController.prototype, "getTokenizedCreditById", null);
__decorate([
    (0, common_1.Post)('transfer'),
    (0, swagger_1.ApiOperation)({
        summary: 'Transfer tokens',
        description: 'Transfer tokenized credits to another address',
    }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                toAddress: {
                    type: 'string',
                    example: '0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1'
                },
                tokenId: { type: 'string', example: '1672531200abc' },
                quantity: { type: 'number', example: 1000 },
            },
            required: ['toAddress', 'tokenId', 'quantity'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
        description: 'Token transfer initiated successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Token transfer initiated successfully' },
                data: {
                    type: 'object',
                    properties: {
                        txHash: { type: 'string', example: '0x1234567890abcdef...' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TokenizationController.prototype, "transferToken", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get tokenization statistics',
        description: 'Retrieve comprehensive tokenization statistics',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Tokenization statistics retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        totalRequests: { type: 'number', example: 85 },
                        pendingRequests: { type: 'number', example: 12 },
                        approvedRequests: { type: 'number', example: 5 },
                        completedRequests: { type: 'number', example: 65 },
                        rejectedRequests: { type: 'number', example: 3 },
                        totalTokenizedCredits: { type: 'number', example: 65 },
                        totalTokensInCirculation: { type: 'number', example: 3250000 },
                        mintedTokens: { type: 'number', example: 45 },
                        listedTokens: { type: 'number', example: 15 },
                        soldTokens: { type: 'number', example: 3 },
                        retiredTokens: { type: 'number', example: 2 },
                    },
                },
            },
        },
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TokenizationController.prototype, "getTokenizationStats", null);
exports.TokenizationController = TokenizationController = __decorate([
    (0, swagger_1.ApiTags)('Tokenization'),
    (0, common_1.Controller)('tokenization'),
    __metadata("design:paramtypes", [tokenization_service_1.TokenizationService])
], TokenizationController);
//# sourceMappingURL=tokenization.controller.js.map