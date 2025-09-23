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
var RetirementService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RetirementService = void 0;
const common_1 = require("@nestjs/common");
const storage_service_1 = require("../storage/storage.service");
const blockchain_service_1 = require("../blockchain/blockchain.service");
const prisma_service_1 = require("../prisma/prisma.service");
let RetirementService = RetirementService_1 = class RetirementService {
    constructor(storageService, blockchainService, prisma) {
        this.storageService = storageService;
        this.blockchainService = blockchainService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(RetirementService_1.name);
    }
    async requestRetirement(companyId, requestRetirementDto, supportingFiles) {
        try {
            const documentHashes = [];
            if (supportingFiles) {
                for (const file of supportingFiles) {
                    const uploadResult = await this.storageService.uploadFile(file);
                    documentHashes.push(uploadResult.hash);
                }
            }
            const retirementRequest = await this.prisma.retirementRequest.create({
                data: {
                    retirementQuantity: requestRetirementDto.creditsToRetire,
                    retirementReason: requestRetirementDto.retirementReason,
                    status: 'PENDING',
                    requestedById: companyId,
                }
            });
            this.logger.log(`Retirement request created: ${retirementRequest.id}`);
            return {
                id: retirementRequest.id,
                companyId,
                creditIds: [requestRetirementDto.tokenizedCreditId],
                retirementQuantity: retirementRequest.retirementQuantity,
                retirementReason: retirementRequest.retirementReason,
                beneficiary: requestRetirementDto.retirementJustification || 'Unknown',
                status: retirementRequest.status,
                requestedDate: retirementRequest.createdAt,
                supportingDocuments: documentHashes,
                metadata: requestRetirementDto.metadata,
            };
        }
        catch (error) {
            this.logger.error('Error creating retirement request:', error);
            throw error;
        }
    }
    async getRetirementRequests(companyId, status, page = 1, limit = 10) {
        try {
            const where = {};
            if (companyId) {
                where.requestedById = companyId;
            }
            if (status) {
                where.status = status;
            }
            const [requests, totalCount] = await Promise.all([
                this.prisma.retirementRequest.findMany({
                    where,
                    include: {
                        requestedBy: {
                            select: {
                                id: true,
                                email: true,
                                role: true
                            }
                        },
                        assignedAuditor: {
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
                this.prisma.retirementRequest.count({ where })
            ]);
            return {
                requests: requests.map(request => ({
                    id: request.id,
                    companyId: request.requestedById,
                    creditIds: [],
                    retirementQuantity: request.retirementQuantity,
                    retirementReason: request.retirementReason,
                    beneficiary: request.beneficiary,
                    status: request.status,
                    requestedDate: request.createdAt,
                    approvedDate: request.retirementDate,
                    auditorId: request.assignedAuditorId,
                    auditorNotes: request.auditorNotes,
                    supportingDocuments: [],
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
            this.logger.error('Error fetching retirement requests:', error);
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
    async getRetirementRequestById(requestId) {
        try {
            const request = await this.prisma.retirementRequest.findUnique({
                where: { id: requestId },
                include: {
                    requestedBy: {
                        select: {
                            id: true,
                            email: true,
                            role: true
                        }
                    },
                    assignedAuditor: {
                        select: {
                            id: true,
                            email: true,
                            role: true
                        }
                    }
                }
            });
            if (!request) {
                throw new common_1.NotFoundException('Retirement request not found');
            }
            return {
                id: request.id,
                companyId: request.requestedById,
                creditIds: [],
                retirementQuantity: request.retirementQuantity,
                retirementReason: request.retirementReason,
                beneficiary: request.beneficiary,
                status: request.status,
                requestedDate: request.createdAt,
                approvedDate: request.retirementDate,
                auditorId: request.assignedAuditorId,
                auditorNotes: request.auditorNotes,
                supportingDocuments: [],
            };
        }
        catch (error) {
            this.logger.error('Error fetching retirement request:', error);
            throw error;
        }
    }
    async approveRetirementRequest(auditorId, requestId, notes) {
        try {
            const request = await this.prisma.retirementRequest.findUnique({
                where: { id: requestId }
            });
            if (!request) {
                throw new common_1.NotFoundException('Retirement request not found');
            }
            if (request.status !== 'PENDING') {
                throw new common_1.BadRequestException('Request is not in pending status');
            }
            await this.prisma.retirementRequest.update({
                where: { id: requestId },
                data: {
                    status: 'APPROVED',
                    assignedAuditorId: auditorId,
                    auditorNotes: notes,
                    retirementDate: new Date(),
                }
            });
            this.logger.log(`Retirement request approved: ${requestId}`);
            return {
                id: request.id,
                companyId: request.requestedById,
                creditIds: [],
                retirementQuantity: request.retirementQuantity,
                retirementReason: request.retirementReason,
                beneficiary: request.beneficiary,
                status: 'APPROVED',
                requestedDate: request.createdAt,
                approvedDate: new Date(),
                auditorId,
                auditorNotes: notes,
                supportingDocuments: [],
            };
        }
        catch (error) {
            this.logger.error('Error approving retirement request:', error);
            throw error;
        }
    }
    async rejectRetirementRequest(auditorId, requestId, reason) {
        try {
            const request = await this.prisma.retirementRequest.findUnique({
                where: { id: requestId }
            });
            if (!request) {
                throw new common_1.NotFoundException('Retirement request not found');
            }
            if (request.status !== 'PENDING') {
                throw new common_1.BadRequestException('Request is not in pending status');
            }
            await this.prisma.retirementRequest.update({
                where: { id: requestId },
                data: {
                    status: 'REJECTED',
                    assignedAuditorId: auditorId,
                    auditorNotes: reason,
                }
            });
            this.logger.log(`Retirement request rejected: ${requestId}`);
            return {
                id: request.id,
                companyId: request.requestedById,
                creditIds: [],
                retirementQuantity: request.retirementQuantity,
                retirementReason: request.retirementReason,
                beneficiary: request.beneficiary,
                status: 'REJECTED',
                requestedDate: request.createdAt,
                auditorId,
                auditorNotes: reason,
                supportingDocuments: [],
            };
        }
        catch (error) {
            this.logger.error('Error rejecting retirement request:', error);
            throw error;
        }
    }
    async completeRetirementRequest(requestId, transactionHash) {
        try {
            const request = await this.prisma.retirementRequest.findUnique({
                where: { id: requestId }
            });
            if (!request) {
                throw new common_1.NotFoundException('Retirement request not found');
            }
            if (request.status !== 'APPROVED') {
                throw new common_1.BadRequestException('Request must be approved before completion');
            }
            await this.prisma.retirementRequest.update({
                where: { id: requestId },
                data: {
                    status: 'COMPLETED',
                }
            });
            this.logger.log(`Retirement request completed: ${requestId}`);
            return {
                id: request.id,
                companyId: request.requestedById,
                creditIds: [],
                retirementQuantity: request.retirementQuantity,
                retirementReason: request.retirementReason,
                beneficiary: request.beneficiary,
                status: 'COMPLETED',
                requestedDate: request.createdAt,
                approvedDate: request.retirementDate,
                completedDate: new Date(),
                supportingDocuments: [],
            };
        }
        catch (error) {
            this.logger.error('Error completing retirement request:', error);
            throw error;
        }
    }
    async getRetirementStats() {
        try {
            const [totalRequests, pendingRequests, approvedRequests, completedRequests, rejectedRequests,] = await Promise.all([
                this.prisma.retirementRequest.count(),
                this.prisma.retirementRequest.count({ where: { status: 'PENDING' } }),
                this.prisma.retirementRequest.count({ where: { status: 'APPROVED' } }),
                this.prisma.retirementRequest.count({ where: { status: 'COMPLETED' } }),
                this.prisma.retirementRequest.count({ where: { status: 'REJECTED' } }),
            ]);
            return {
                totalRequests,
                pendingRequests,
                approvedRequests,
                completedRequests,
                rejectedRequests,
                totalRetirements: completedRequests,
                pendingRetirements: pendingRequests,
                completedRetirements: completedRequests,
            };
        }
        catch (error) {
            this.logger.error('Error fetching retirement stats:', error);
            return {
                totalRequests: 0,
                pendingRequests: 0,
                approvedRequests: 0,
                completedRequests: 0,
                rejectedRequests: 0,
                totalRetirements: 0,
                pendingRetirements: 0,
                completedRetirements: 0,
            };
        }
    }
    async assignAuditor(requestId, auditorId) {
        try {
            const request = await this.prisma.retirementRequest.findUnique({
                where: { id: requestId }
            });
            if (!request) {
                throw new common_1.NotFoundException('Retirement request not found');
            }
            await this.prisma.retirementRequest.update({
                where: { id: requestId },
                data: {
                    assignedAuditorId: auditorId,
                }
            });
            this.logger.log(`Auditor assigned to retirement request: ${requestId}`);
            return {
                id: request.id,
                companyId: request.requestedById,
                creditIds: [],
                retirementQuantity: request.retirementQuantity,
                retirementReason: request.retirementReason,
                beneficiary: request.beneficiary,
                status: request.status,
                requestedDate: request.createdAt,
                auditorId,
                supportingDocuments: [],
            };
        }
        catch (error) {
            this.logger.error('Error assigning auditor:', error);
            throw error;
        }
    }
    async submitAuditReview(requestId, auditorId, decision, notes) {
        try {
            const request = await this.prisma.retirementRequest.findUnique({
                where: { id: requestId }
            });
            if (!request) {
                throw new common_1.NotFoundException('Retirement request not found');
            }
            const newStatus = decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
            await this.prisma.retirementRequest.update({
                where: { id: requestId },
                data: {
                    status: newStatus,
                    auditorNotes: notes,
                }
            });
            this.logger.log(`Audit review submitted for retirement request: ${requestId}`);
            return {
                id: request.id,
                companyId: request.requestedById,
                creditIds: [],
                retirementQuantity: request.retirementQuantity,
                retirementReason: request.retirementReason,
                beneficiary: request.beneficiary,
                status: newStatus,
                requestedDate: request.createdAt,
                auditorId,
                auditorNotes: notes,
                supportingDocuments: [],
            };
        }
        catch (error) {
            this.logger.error('Error submitting audit review:', error);
            throw error;
        }
    }
    async getRetirementCertificates(companyId, page = 1, limit = 10) {
        try {
            const [certificates, totalCount] = await Promise.all([
                this.prisma.retirementRequest.findMany({
                    where: {
                        requestedById: companyId,
                        status: 'COMPLETED'
                    },
                    orderBy: { createdAt: 'desc' },
                    skip: (page - 1) * limit,
                    take: limit,
                }),
                this.prisma.retirementRequest.count({
                    where: {
                        requestedById: companyId,
                        status: 'COMPLETED'
                    }
                })
            ]);
            return {
                certificates: certificates.map(request => ({
                    id: `cert_${request.id}`,
                    retirementRequestId: request.id,
                    certificateNumber: `RET-${request.id}`,
                    issueDate: request.retirementDate || request.createdAt,
                    expiryDate: new Date(request.retirementDate?.getTime() + 365 * 24 * 60 * 60 * 1000) || new Date(),
                    retirementQuantity: request.retirementQuantity,
                    beneficiary: request.beneficiary || 'Unknown',
                    retirementReason: request.retirementReason,
                    verificationHash: `hash_${request.id}`,
                    companyEmissionsOffset: request.retirementQuantity,
                    certificateData: {
                        requestId: request.id,
                        companyId: request.requestedById,
                        retirementDate: request.retirementDate,
                    },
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
            this.logger.error('Error fetching retirement certificates:', error);
            return {
                certificates: [],
                pagination: {
                    currentPage: page,
                    totalPages: 0,
                    totalItems: 0,
                    itemsPerPage: limit,
                },
            };
        }
    }
    async getRetirementCertificateById(certificateId) {
        try {
            const request = await this.prisma.retirementRequest.findUnique({
                where: { id: certificateId }
            });
            if (!request) {
                throw new common_1.NotFoundException('Retirement certificate not found');
            }
            return {
                id: `cert_${request.id}`,
                retirementRequestId: request.id,
                certificateNumber: `RET-${request.id}`,
                issueDate: request.retirementDate || request.createdAt,
                expiryDate: new Date(request.retirementDate?.getTime() + 365 * 24 * 60 * 60 * 1000) || new Date(),
                retirementQuantity: request.retirementQuantity,
                beneficiary: request.beneficiary || 'Unknown',
                retirementReason: request.retirementReason,
                verificationHash: `hash_${request.id}`,
                companyEmissionsOffset: request.retirementQuantity,
                certificateData: {
                    requestId: request.id,
                    companyId: request.requestedById,
                    retirementDate: request.retirementDate,
                },
            };
        }
        catch (error) {
            this.logger.error('Error fetching retirement certificate:', error);
            throw error;
        }
    }
    async generateRetirementCertificate(requestId) {
        try {
            const request = await this.prisma.retirementRequest.findUnique({
                where: { id: requestId }
            });
            if (!request) {
                throw new common_1.NotFoundException('Retirement request not found');
            }
            if (request.status !== 'COMPLETED') {
                throw new common_1.BadRequestException('Request must be completed to generate certificate');
            }
            const certificateNumber = `RET-${Date.now()}`;
            const issueDate = new Date();
            const expiryDate = new Date();
            expiryDate.setFullYear(expiryDate.getFullYear() + 1);
            const certificate = {
                id: `cert_${Date.now()}`,
                retirementRequestId: requestId,
                certificateNumber,
                issueDate,
                expiryDate,
                retirementQuantity: request.retirementQuantity,
                beneficiary: request.beneficiary || 'Unknown',
                retirementReason: request.retirementReason,
                verificationHash: `hash_${Date.now()}`,
                companyEmissionsOffset: request.retirementQuantity,
                certificateData: {
                    requestId,
                    companyId: request.requestedById,
                    retirementDate: request.retirementDate,
                },
            };
            this.logger.log(`Retirement certificate generated: ${certificateNumber}`);
            return certificate;
        }
        catch (error) {
            this.logger.error('Error generating retirement certificate:', error);
            throw error;
        }
    }
};
exports.RetirementService = RetirementService;
exports.RetirementService = RetirementService = RetirementService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [storage_service_1.StorageService,
        blockchain_service_1.BlockchainService,
        prisma_service_1.PrismaService])
], RetirementService);
//# sourceMappingURL=retirement.service.js.map