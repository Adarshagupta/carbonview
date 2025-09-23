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
var TokenizationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenizationService = void 0;
const common_1 = require("@nestjs/common");
const storage_service_1 = require("../storage/storage.service");
const blockchain_service_1 = require("../blockchain/blockchain.service");
const prisma_service_1 = require("../prisma/prisma.service");
let TokenizationService = TokenizationService_1 = class TokenizationService {
    constructor(storageService, blockchainService, prisma) {
        this.storageService = storageService;
        this.blockchainService = blockchainService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(TokenizationService_1.name);
    }
    async requestTokenization(requestedBy, createDto, supportingFiles) {
        return this.createTokenizationRequest(requestedBy, createDto, supportingFiles);
    }
    async createTokenizationRequest(requestedBy, createDto, supportingFiles) {
        try {
            const documentHashes = [];
            if (supportingFiles) {
                for (const file of supportingFiles) {
                    const uploadResult = await this.storageService.uploadFile(file);
                    documentHashes.push(uploadResult.hash);
                }
            }
            const request = await this.prisma.tokenizationRequest.create({
                data: {
                    projectId: createDto.registryProjectId,
                    creditQuantity: createDto.quantityToTokenize,
                    tokenizationType: 'FULL',
                    requestStatus: 'PENDING',
                    requestedById: requestedBy,
                }
            });
            this.logger.log(`Tokenization request created: ${request.id}`);
            return {
                id: request.id,
                projectId: request.projectId,
                creditQuantity: request.creditQuantity,
                tokenizationType: request.tokenizationType,
                requestStatus: request.requestStatus,
                requestedBy: request.requestedById,
                supportingDocuments: documentHashes,
                metadata: createDto.metadata,
                createdDate: request.createdAt,
                lastUpdated: request.updatedAt,
            };
        }
        catch (error) {
            this.logger.error('Error creating tokenization request:', error);
            throw error;
        }
    }
    async getTokenizationRequests(requestedBy, page = 1, limit = 10, status) {
        try {
            const where = {};
            if (requestedBy) {
                where.requestedById = requestedBy;
            }
            if (status) {
                where.requestStatus = status;
            }
            const [requests, totalCount] = await Promise.all([
                this.prisma.tokenizationRequest.findMany({
                    where,
                    include: {
                        project: {
                            select: {
                                id: true,
                                projectName: true,
                                projectType: true
                            }
                        },
                        requestedBy: {
                            select: {
                                id: true,
                                email: true,
                                role: true
                            }
                        },
                        approvedBy: {
                            select: {
                                id: true,
                                email: true,
                                role: true
                            }
                        }
                    },
                    orderBy: { createdAt: 'desc' },
                    skip: (page - 1) * limit,
                    take: limit,
                }),
                this.prisma.tokenizationRequest.count({ where })
            ]);
            return {
                requests: requests.map(request => ({
                    id: request.id,
                    projectId: request.projectId,
                    creditQuantity: request.creditQuantity,
                    tokenizationType: request.tokenizationType,
                    requestStatus: request.requestStatus,
                    requestedBy: request.requestedById,
                    approvedBy: request.approvedById,
                    approvedDate: request.approvedDate,
                    completedDate: request.completedDate,
                    rejectionReason: request.rejectionReason,
                    supportingDocuments: [],
                    metadata: {},
                    createdDate: request.createdAt,
                    lastUpdated: request.updatedAt,
                })),
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalCount / limit),
                    totalItems: totalCount,
                    itemsPerPage: limit,
                },
            };
        }
        catch (error) {
            this.logger.error('Error fetching tokenization requests:', error);
            return {
                requests: [],
                pagination: {
                    currentPage: page,
                    totalPages: 0,
                    totalItems: 0,
                    itemsPerPage: limit,
                },
            };
        }
    }
    async getTokenizationRequestById(requestId) {
        try {
            const request = await this.prisma.tokenizationRequest.findUnique({
                where: { id: requestId },
                include: {
                    project: {
                        select: {
                            id: true,
                            projectName: true,
                            projectType: true
                        }
                    },
                    requestedBy: {
                        select: {
                            id: true,
                            email: true,
                            role: true
                        }
                    },
                    approvedBy: {
                        select: {
                            id: true,
                            email: true,
                            role: true
                        }
                    }
                }
            });
            if (!request) {
                throw new common_1.NotFoundException('Tokenization request not found');
            }
            return {
                id: request.id,
                projectId: request.projectId,
                creditQuantity: request.creditQuantity,
                tokenizationType: request.tokenizationType,
                requestStatus: request.requestStatus,
                requestedBy: request.requestedById,
                approvedBy: request.approvedById,
                approvedDate: request.approvedDate,
                completedDate: request.completedDate,
                rejectionReason: request.rejectionReason,
                supportingDocuments: [],
                metadata: {},
                createdDate: request.createdAt,
                lastUpdated: request.updatedAt,
            };
        }
        catch (error) {
            this.logger.error('Error fetching tokenization request:', error);
            throw error;
        }
    }
    async approveTokenization(requestId, approvedBy, notes) {
        return this.approveTokenizationRequest(requestId, approvedBy, notes);
    }
    async rejectTokenization(requestId, rejectedBy, reason) {
        return this.rejectTokenizationRequest(requestId, rejectedBy, reason);
    }
    async approveTokenizationRequest(requestId, approvedBy, notes) {
        try {
            const request = await this.prisma.tokenizationRequest.findUnique({
                where: { id: requestId }
            });
            if (!request) {
                throw new common_1.NotFoundException('Tokenization request not found');
            }
            if (request.requestStatus !== 'PENDING') {
                throw new common_1.BadRequestException('Request is not in pending status');
            }
            await this.prisma.tokenizationRequest.update({
                where: { id: requestId },
                data: {
                    requestStatus: 'APPROVED',
                    approvedById: approvedBy,
                    approvedDate: new Date(),
                }
            });
            this.logger.log(`Tokenization request approved: ${requestId}`);
            return {
                id: request.id,
                projectId: request.projectId,
                creditQuantity: request.creditQuantity,
                tokenizationType: request.tokenizationType,
                requestStatus: 'APPROVED',
                requestedBy: request.requestedById,
                approvedBy,
                approvedDate: new Date(),
                supportingDocuments: [],
                metadata: {},
                createdDate: request.createdAt,
                lastUpdated: new Date(),
            };
        }
        catch (error) {
            this.logger.error('Error approving tokenization request:', error);
            throw error;
        }
    }
    async rejectTokenizationRequest(requestId, rejectedBy, reason) {
        try {
            const request = await this.prisma.tokenizationRequest.findUnique({
                where: { id: requestId }
            });
            if (!request) {
                throw new common_1.NotFoundException('Tokenization request not found');
            }
            if (request.requestStatus !== 'PENDING') {
                throw new common_1.BadRequestException('Request is not in pending status');
            }
            await this.prisma.tokenizationRequest.update({
                where: { id: requestId },
                data: {
                    requestStatus: 'REJECTED',
                    rejectionReason: reason,
                }
            });
            this.logger.log(`Tokenization request rejected: ${requestId}`);
            return {
                id: request.id,
                projectId: request.projectId,
                creditQuantity: request.creditQuantity,
                tokenizationType: request.tokenizationType,
                requestStatus: 'REJECTED',
                requestedBy: request.requestedById,
                rejectionReason: reason,
                supportingDocuments: [],
                metadata: {},
                createdDate: request.createdAt,
                lastUpdated: new Date(),
            };
        }
        catch (error) {
            this.logger.error('Error rejecting tokenization request:', error);
            throw error;
        }
    }
    async processTokenization(requestId, tokenContractAddress, transactionHash, quantity) {
        try {
            const request = await this.prisma.tokenizationRequest.findUnique({
                where: { id: requestId }
            });
            if (!request) {
                throw new common_1.NotFoundException('Tokenization request not found');
            }
            if (request.requestStatus !== 'APPROVED') {
                throw new common_1.BadRequestException('Request must be approved before processing');
            }
            const tokenizedCredits = [];
            for (let i = 0; i < request.creditQuantity; i++) {
                const tokenId = `token_${Date.now()}_${i}`;
                const creditSerialNumber = `credit_${Date.now()}_${i}`;
                const tokenizedCredit = await this.prisma.tokenizedCredit.create({
                    data: {
                        tokenizationRequestId: requestId,
                        projectId: request.projectId,
                        creditSerialNumber,
                        tokenId,
                        tokenContractAddress,
                        tokenStandard: 'ERC-721',
                        tokenMetadata: JSON.stringify({
                            projectId: request.projectId,
                            creditSerialNumber,
                            tokenizationDate: new Date(),
                        }),
                        status: 'MINTED',
                        mintedDate: new Date(),
                        currentHolder: request.requestedById,
                        transactionHash,
                    }
                });
                tokenizedCredits.push({
                    id: tokenizedCredit.id,
                    tokenizationRequestId: requestId,
                    projectId: request.projectId,
                    creditSerialNumber,
                    tokenId,
                    tokenContractAddress,
                    tokenStandard: 'ERC-721',
                    tokenMetadata: JSON.parse(tokenizedCredit.tokenMetadata),
                    status: 'MINTED',
                    mintedDate: tokenizedCredit.mintedDate,
                    currentHolder: tokenizedCredit.currentHolder,
                    transactionHash,
                });
            }
            await this.prisma.tokenizationRequest.update({
                where: { id: requestId },
                data: {
                    requestStatus: 'COMPLETED',
                    completedDate: new Date(),
                }
            });
            this.logger.log(`Tokenization completed: ${requestId}, ${tokenizedCredits.length} tokens minted`);
            return tokenizedCredits;
        }
        catch (error) {
            this.logger.error('Error processing tokenization:', error);
            throw error;
        }
    }
    async getTokenizedCredits(holderId, page = 1, limit = 10, projectId, status) {
        try {
            const where = {};
            if (projectId) {
                where.projectId = projectId;
            }
            if (holderId) {
                where.currentHolder = holderId;
            }
            if (status) {
                where.status = status;
            }
            const [credits, totalCount] = await Promise.all([
                this.prisma.tokenizedCredit.findMany({
                    where,
                    include: {
                        project: {
                            select: {
                                id: true,
                                projectName: true,
                                projectType: true
                            }
                        },
                        tokenizationRequest: {
                            select: {
                                id: true,
                                creditQuantity: true,
                                requestStatus: true
                            }
                        }
                    },
                    orderBy: { createdAt: 'desc' },
                    skip: (page - 1) * limit,
                    take: limit,
                }),
                this.prisma.tokenizedCredit.count({ where })
            ]);
            return {
                credits: credits.map(credit => ({
                    id: credit.id,
                    tokenizationRequestId: credit.tokenizationRequestId,
                    projectId: credit.projectId,
                    creditSerialNumber: credit.creditSerialNumber,
                    tokenId: credit.tokenId,
                    tokenContractAddress: credit.tokenContractAddress,
                    tokenStandard: credit.tokenStandard,
                    tokenMetadata: JSON.parse(credit.tokenMetadata),
                    status: credit.status,
                    mintedDate: credit.mintedDate,
                    burnedDate: credit.burnedDate,
                    transferredDate: credit.transferredDate,
                    currentHolder: credit.currentHolder,
                    transactionHash: credit.transactionHash,
                })),
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalCount / limit),
                    totalItems: totalCount,
                    itemsPerPage: limit,
                },
            };
        }
        catch (error) {
            this.logger.error('Error fetching tokenized credits:', error);
            return {
                credits: [],
                pagination: {
                    currentPage: page,
                    totalPages: 0,
                    totalItems: 0,
                    itemsPerPage: limit,
                },
            };
        }
    }
    async getTokenizedCreditById(creditId) {
        try {
            const credit = await this.prisma.tokenizedCredit.findUnique({
                where: { id: creditId },
                include: {
                    project: {
                        select: {
                            id: true,
                            projectName: true,
                            projectType: true
                        }
                    },
                    tokenizationRequest: {
                        select: {
                            id: true,
                            creditQuantity: true,
                            requestStatus: true
                        }
                    }
                }
            });
            if (!credit) {
                throw new common_1.NotFoundException('Tokenized credit not found');
            }
            return {
                id: credit.id,
                tokenizationRequestId: credit.tokenizationRequestId,
                projectId: credit.projectId,
                creditSerialNumber: credit.creditSerialNumber,
                tokenId: credit.tokenId,
                tokenContractAddress: credit.tokenContractAddress,
                tokenStandard: credit.tokenStandard,
                tokenMetadata: JSON.parse(credit.tokenMetadata),
                status: credit.status,
                mintedDate: credit.mintedDate,
                burnedDate: credit.burnedDate,
                transferredDate: credit.transferredDate,
                currentHolder: credit.currentHolder,
                transactionHash: credit.transactionHash,
            };
        }
        catch (error) {
            this.logger.error('Error fetching tokenized credit:', error);
            throw error;
        }
    }
    async transferToken(fromUserId, toUserId, creditId, transactionHash) {
        try {
            const credit = await this.prisma.tokenizedCredit.findUnique({
                where: { id: creditId }
            });
            if (!credit) {
                throw new common_1.NotFoundException('Tokenized credit not found');
            }
            if (credit.currentHolder !== fromUserId) {
                throw new common_1.BadRequestException('You are not the current holder of this token');
            }
            if (credit.status !== 'MINTED') {
                throw new common_1.BadRequestException('Token is not in minted status');
            }
            await this.prisma.tokenizedCredit.update({
                where: { id: creditId },
                data: {
                    currentHolder: toUserId,
                    status: 'TRANSFERRED',
                    transferredDate: new Date(),
                    transactionHash,
                }
            });
            this.logger.log(`Token transferred: ${creditId} from ${fromUserId} to ${toUserId}`);
            return {
                id: credit.id,
                tokenizationRequestId: credit.tokenizationRequestId,
                projectId: credit.projectId,
                creditSerialNumber: credit.creditSerialNumber,
                tokenId: credit.tokenId,
                tokenContractAddress: credit.tokenContractAddress,
                tokenStandard: credit.tokenStandard,
                tokenMetadata: JSON.parse(credit.tokenMetadata),
                status: 'TRANSFERRED',
                mintedDate: credit.mintedDate,
                transferredDate: new Date(),
                currentHolder: toUserId,
                transactionHash,
            };
        }
        catch (error) {
            this.logger.error('Error transferring token:', error);
            throw error;
        }
    }
    async getTokenizationStats() {
        try {
            const [totalRequests, pendingRequests, approvedRequests, rejectedRequests, completedRequests, totalTokensMinted, totalTokensBurned, totalTokensTransferred, totalCreditQuantity,] = await Promise.all([
                this.prisma.tokenizationRequest.count(),
                this.prisma.tokenizationRequest.count({ where: { requestStatus: 'PENDING' } }),
                this.prisma.tokenizationRequest.count({ where: { requestStatus: 'APPROVED' } }),
                this.prisma.tokenizationRequest.count({ where: { requestStatus: 'REJECTED' } }),
                this.prisma.tokenizationRequest.count({ where: { requestStatus: 'COMPLETED' } }),
                this.prisma.tokenizedCredit.count({ where: { status: 'MINTED' } }),
                this.prisma.tokenizedCredit.count({ where: { status: 'BURNED' } }),
                this.prisma.tokenizedCredit.count({ where: { status: 'TRANSFERRED' } }),
                this.prisma.tokenizationRequest.aggregate({
                    _sum: { creditQuantity: true }
                }).then(result => result._sum.creditQuantity || 0),
            ]);
            return {
                totalRequests,
                pendingRequests,
                approvedRequests,
                rejectedRequests,
                completedRequests,
                totalTokensMinted,
                totalTokensBurned,
                totalTokensTransferred,
                totalCreditQuantity,
                averageTokenizationTime: 7,
            };
        }
        catch (error) {
            this.logger.error('Error fetching tokenization stats:', error);
            return {
                totalRequests: 0,
                pendingRequests: 0,
                approvedRequests: 0,
                rejectedRequests: 0,
                completedRequests: 0,
                totalTokensMinted: 0,
                totalTokensBurned: 0,
                totalTokensTransferred: 0,
                totalCreditQuantity: 0,
                averageTokenizationTime: 0,
            };
        }
    }
};
exports.TokenizationService = TokenizationService;
exports.TokenizationService = TokenizationService = TokenizationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [storage_service_1.StorageService,
        blockchain_service_1.BlockchainService,
        prisma_service_1.PrismaService])
], TokenizationService);
//# sourceMappingURL=tokenization.service.js.map