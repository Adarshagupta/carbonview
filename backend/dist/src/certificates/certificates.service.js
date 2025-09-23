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
var CertificatesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CertificatesService = void 0;
const common_1 = require("@nestjs/common");
const storage_service_1 = require("../storage/storage.service");
const notifications_service_1 = require("../notifications/notifications.service");
const prisma_service_1 = require("../prisma/prisma.service");
let CertificatesService = CertificatesService_1 = class CertificatesService {
    constructor(storageService, notificationsService, prisma) {
        this.storageService = storageService;
        this.notificationsService = notificationsService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(CertificatesService_1.name);
        this.initializeTemplates();
    }
    initializeTemplates() {
        const templates = [
            {
                id: 'template_1',
                name: 'Standard Carbon Credit Certificate',
                description: 'Standard certificate for carbon credit projects',
                templateData: {
                    layout: 'standard',
                    fields: ['projectName', 'creditQuantity', 'issueDate', 'expiryDate'],
                    styling: 'default',
                },
                isActive: true,
                createdDate: new Date(),
            },
            {
                id: 'template_2',
                name: 'Premium Carbon Credit Certificate',
                description: 'Premium certificate with enhanced design',
                templateData: {
                    layout: 'premium',
                    fields: ['projectName', 'creditQuantity', 'issueDate', 'expiryDate', 'verificationHash'],
                    styling: 'premium',
                },
                isActive: true,
                createdDate: new Date(),
            },
        ];
    }
    async createCertificate(issuerId, createDto) {
        return this.generateCertificate(issuerId, createDto);
    }
    async generateCertificate(issuerId, generateDto) {
        try {
            const certificate = await this.prisma.certificate.create({
                data: {
                    certificateNumber: `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                    projectId: generateDto.entityId,
                    creditQuantity: generateDto.creditsAmount,
                    creditSerialNumbers: JSON.stringify([]),
                    issueDate: new Date(),
                    expiryDate: new Date(Date.now() + generateDto.validityPeriodDays * 24 * 60 * 60 * 1000),
                    status: 'ISSUED',
                    verificationHash: `hash-${Date.now()}`,
                    issuerId,
                    holderId: generateDto.recipientId,
                }
            });
            this.logger.log(`Certificate generated: ${certificate.certificateNumber}`);
            return {
                id: certificate.id,
                certificateNumber: certificate.certificateNumber,
                projectId: certificate.projectId,
                creditQuantity: certificate.creditQuantity,
                creditSerialNumbers: JSON.parse(certificate.creditSerialNumbers),
                issueDate: certificate.issueDate,
                expiryDate: certificate.expiryDate,
                status: certificate.status,
                verificationHash: certificate.verificationHash,
                issuerId: certificate.issuerId,
                holderId: certificate.holderId,
                certificateData: generateDto.certificateData,
                createdDate: certificate.createdAt,
                lastUpdated: certificate.updatedAt,
            };
        }
        catch (error) {
            this.logger.error('Error generating certificate:', error);
            throw error;
        }
    }
    async getCertificates(holderId, issuerId, status, page = 1, limit = 10) {
        try {
            const where = {};
            if (holderId) {
                where.holderId = holderId;
            }
            if (issuerId) {
                where.issuerId = issuerId;
            }
            if (status) {
                where.status = status;
            }
            const [certificates, totalCount] = await Promise.all([
                this.prisma.certificate.findMany({
                    where,
                    include: {
                        project: {
                            select: {
                                id: true,
                                projectName: true,
                                projectType: true
                            }
                        },
                        issuer: {
                            select: {
                                id: true,
                                email: true,
                                role: true
                            }
                        },
                        holder: {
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
                this.prisma.certificate.count({ where })
            ]);
            return {
                certificates: certificates.map(certificate => ({
                    id: certificate.id,
                    certificateNumber: certificate.certificateNumber,
                    projectId: certificate.projectId,
                    creditQuantity: certificate.creditQuantity,
                    creditSerialNumbers: JSON.parse(certificate.creditSerialNumbers),
                    issueDate: certificate.issueDate,
                    expiryDate: certificate.expiryDate,
                    status: certificate.status,
                    verificationHash: certificate.verificationHash,
                    issuerId: certificate.issuerId,
                    holderId: certificate.holderId,
                    certificateData: {},
                    createdDate: certificate.createdAt,
                    lastUpdated: certificate.updatedAt,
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
            this.logger.error('Error fetching certificates:', error);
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
    async getCertificateById(certificateId) {
        try {
            const certificate = await this.prisma.certificate.findUnique({
                where: { id: certificateId },
                include: {
                    project: {
                        select: {
                            id: true,
                            projectName: true,
                            projectType: true
                        }
                    },
                    issuer: {
                        select: {
                            id: true,
                            email: true,
                            role: true
                        }
                    },
                    holder: {
                        select: {
                            id: true,
                            email: true,
                            role: true
                        }
                    }
                }
            });
            if (!certificate) {
                throw new common_1.NotFoundException('Certificate not found');
            }
            return {
                id: certificate.id,
                certificateNumber: certificate.certificateNumber,
                projectId: certificate.projectId,
                creditQuantity: certificate.creditQuantity,
                creditSerialNumbers: JSON.parse(certificate.creditSerialNumbers),
                issueDate: certificate.issueDate,
                expiryDate: certificate.expiryDate,
                status: certificate.status,
                verificationHash: certificate.verificationHash,
                issuerId: certificate.issuerId,
                holderId: certificate.holderId,
                certificateData: {},
                createdDate: certificate.createdAt,
                lastUpdated: certificate.updatedAt,
            };
        }
        catch (error) {
            this.logger.error('Error fetching certificate:', error);
            throw error;
        }
    }
    async getCertificateByNumber(certificateNumber) {
        try {
            const certificate = await this.prisma.certificate.findFirst({
                where: { certificateNumber },
                include: {
                    project: {
                        select: {
                            id: true,
                            projectName: true,
                            projectType: true
                        }
                    },
                    issuer: {
                        select: {
                            id: true,
                            email: true,
                            role: true
                        }
                    }
                }
            });
            if (!certificate) {
                throw new common_1.NotFoundException('Certificate not found');
            }
            return {
                id: certificate.id,
                certificateNumber: certificate.certificateNumber,
                projectId: certificate.projectId,
                creditQuantity: certificate.creditQuantity,
                creditSerialNumbers: JSON.parse(certificate.creditSerialNumbers || '[]'),
                issueDate: certificate.issueDate,
                expiryDate: certificate.expiryDate,
                status: certificate.status,
                verificationHash: certificate.verificationHash,
                issuerId: certificate.issuerId,
                holderId: certificate.holderId,
                certificateData: {},
                createdDate: certificate.createdAt,
                lastUpdated: certificate.updatedAt,
            };
        }
        catch (error) {
            this.logger.error('Error fetching certificate by number:', error);
            throw new common_1.NotFoundException('Certificate not found');
        }
    }
    async updateCertificateStatus(certificateId, status, notes) {
        try {
            const certificate = await this.prisma.certificate.update({
                where: { id: certificateId },
                data: {
                    status,
                    metadata: notes ? JSON.stringify({ notes }) : undefined,
                }
            });
            return this.getCertificateById(certificateId);
        }
        catch (error) {
            this.logger.error('Error updating certificate status:', error);
            throw new common_1.BadRequestException('Failed to update certificate status');
        }
    }
    async verifyCertificate(certificateId) {
        try {
            const certificate = await this.prisma.certificate.findUnique({
                where: { id: certificateId }
            });
            if (!certificate) {
                return {
                    certificateId,
                    verificationStatus: 'INVALID',
                    verificationDetails: { error: 'Certificate not found' },
                };
            }
            const now = new Date();
            let verificationStatus = 'VALID';
            if (certificate.status === 'REVOKED') {
                verificationStatus = 'REVOKED';
            }
            else if (certificate.status === 'EXPIRED' || certificate.expiryDate < now) {
                verificationStatus = 'EXPIRED';
            }
            else if (certificate.status !== 'ACTIVE') {
                verificationStatus = 'INVALID';
            }
            return {
                certificateId,
                verificationStatus,
                verificationDetails: {
                    certificateNumber: certificate.certificateNumber,
                    status: certificate.status,
                    issueDate: certificate.issueDate,
                    expiryDate: certificate.expiryDate,
                    verificationHash: certificate.verificationHash,
                },
            };
        }
        catch (error) {
            this.logger.error('Error verifying certificate:', error);
            return {
                certificateId,
                verificationStatus: 'INVALID',
                verificationDetails: { error: 'Verification failed' },
            };
        }
    }
    async revokeCertificate(certificateId, reason, revokedBy) {
        try {
            const certificate = await this.prisma.certificate.findUnique({
                where: { id: certificateId }
            });
            if (!certificate) {
                throw new common_1.NotFoundException('Certificate not found');
            }
            if (certificate.status === 'REVOKED') {
                throw new common_1.BadRequestException('Certificate is already revoked');
            }
            await this.prisma.certificate.update({
                where: { id: certificateId },
                data: { status: 'REVOKED' }
            });
            this.logger.log(`Certificate revoked: ${certificateId}, Reason: ${reason}`);
            return {
                id: certificate.id,
                certificateNumber: certificate.certificateNumber,
                projectId: certificate.projectId,
                creditQuantity: certificate.creditQuantity,
                creditSerialNumbers: JSON.parse(certificate.creditSerialNumbers),
                issueDate: certificate.issueDate,
                expiryDate: certificate.expiryDate,
                status: 'REVOKED',
                verificationHash: certificate.verificationHash,
                issuerId: certificate.issuerId,
                holderId: certificate.holderId,
                certificateData: {},
                createdDate: certificate.createdAt,
                lastUpdated: new Date(),
            };
        }
        catch (error) {
            this.logger.error('Error revoking certificate:', error);
            throw error;
        }
    }
    async getCertificateTemplates() {
        return [
            {
                id: 'template_1',
                name: 'Standard Carbon Credit Certificate',
                description: 'Standard certificate for carbon credit projects',
                templateData: {
                    layout: 'standard',
                    fields: ['projectName', 'creditQuantity', 'issueDate', 'expiryDate'],
                    styling: 'default',
                },
                isActive: true,
                createdDate: new Date(),
            },
            {
                id: 'template_2',
                name: 'Premium Carbon Credit Certificate',
                description: 'Premium certificate with enhanced design',
                templateData: {
                    layout: 'premium',
                    fields: ['projectName', 'creditQuantity', 'issueDate', 'expiryDate', 'verificationHash'],
                    styling: 'premium',
                },
                isActive: true,
                createdDate: new Date(),
            },
        ];
    }
    async downloadCertificate(certificateId) {
        try {
            const certificate = await this.prisma.certificate.findUnique({
                where: { id: certificateId }
            });
            if (!certificate) {
                throw new common_1.NotFoundException('Certificate not found');
            }
            const certificateData = {
                certificateNumber: certificate.certificateNumber,
                projectId: certificate.projectId,
                creditQuantity: certificate.creditQuantity,
                issueDate: certificate.issueDate,
                expiryDate: certificate.expiryDate,
                verificationHash: certificate.verificationHash,
            };
            const mockPdfBuffer = Buffer.from(JSON.stringify(certificateData));
            this.logger.log(`Certificate downloaded: ${certificateId}`);
            return mockPdfBuffer;
        }
        catch (error) {
            this.logger.error('Error downloading certificate:', error);
            throw error;
        }
    }
    async getCertificateStats() {
        try {
            const [totalCertificates, activeCertificates, expiredCertificates, revokedCertificates,] = await Promise.all([
                this.prisma.certificate.count(),
                this.prisma.certificate.count({ where: { status: 'ACTIVE' } }),
                this.prisma.certificate.count({ where: { status: 'EXPIRED' } }),
                this.prisma.certificate.count({ where: { status: 'REVOKED' } }),
            ]);
            return {
                totalCertificates,
                activeCertificates,
                expiredCertificates,
                revokedCertificates,
            };
        }
        catch (error) {
            this.logger.error('Error fetching certificate stats:', error);
            return {
                totalCertificates: 0,
                activeCertificates: 0,
                expiredCertificates: 0,
                revokedCertificates: 0,
            };
        }
    }
};
exports.CertificatesService = CertificatesService;
exports.CertificatesService = CertificatesService = CertificatesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [storage_service_1.StorageService,
        notifications_service_1.NotificationsService,
        prisma_service_1.PrismaService])
], CertificatesService);
//# sourceMappingURL=certificates.service.js.map