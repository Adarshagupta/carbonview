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
var AuditsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditsService = void 0;
const common_1 = require("@nestjs/common");
const create_audit_dto_1 = require("./dto/create-audit.dto");
const storage_service_1 = require("../storage/storage.service");
const notifications_service_1 = require("../notifications/notifications.service");
const prisma_service_1 = require("../prisma/prisma.service");
let AuditsService = AuditsService_1 = class AuditsService {
    constructor(storageService, notificationsService, prisma) {
        this.storageService = storageService;
        this.notificationsService = notificationsService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(AuditsService_1.name);
    }
    async createAudit(requestedBy, createAuditDto) {
        try {
            const audit = await this.prisma.auditRequest.create({
                data: {
                    entityId: createAuditDto.entityId,
                    entityType: createAuditDto.entityType,
                    auditType: createAuditDto.auditType,
                    description: createAuditDto.description,
                    status: 'PENDING',
                    requestedById: requestedBy,
                    auditDate: new Date(createAuditDto.requestedCompletionDate),
                }
            });
            this.logger.log(`Audit created: ${audit.id} - ${createAuditDto.title}`);
            return {
                id: audit.id,
                auditType: audit.auditType,
                entityId: audit.entityId,
                entityType: audit.entityType,
                title: createAuditDto.title,
                description: audit.description,
                priority: createAuditDto.priority,
                status: audit.status,
                requestedBy: audit.requestedById,
                requestedCompletionDate: audit.auditDate,
                auditCriteria: createAuditDto.auditCriteria,
                specialInstructions: createAuditDto.specialInstructions,
                createdDate: audit.createdAt,
                lastUpdated: audit.updatedAt,
                metadata: createAuditDto.metadata,
            };
        }
        catch (error) {
            this.logger.error('Error creating audit:', error);
            throw error;
        }
    }
    async getAudits(assignedTo, status, auditType, priority, page = 1, limit = 10) {
        try {
            const where = {};
            if (assignedTo) {
                where.assignedAuditorId = assignedTo;
            }
            if (status) {
                where.status = status;
            }
            if (auditType) {
                where.auditType = auditType;
            }
            const [audits, totalCount] = await Promise.all([
                this.prisma.auditRequest.findMany({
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
                this.prisma.auditRequest.count({ where })
            ]);
            return {
                audits: audits.map(audit => ({
                    id: audit.id,
                    auditType: audit.auditType,
                    entityId: audit.entityId,
                    entityType: audit.entityType,
                    title: `Audit for ${audit.entityType}`,
                    description: audit.description,
                    priority: create_audit_dto_1.AuditPriority.MEDIUM,
                    status: audit.status,
                    requestedBy: audit.requestedById,
                    assignedTo: audit.assignedAuditorId,
                    requestedCompletionDate: audit.auditDate,
                    createdDate: audit.createdAt,
                    lastUpdated: audit.updatedAt,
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
            this.logger.error('Error fetching audits:', error);
            return {
                audits: [],
                pagination: {
                    currentPage: page,
                    totalPages: 0,
                    totalItems: 0,
                    itemsPerPage: limit,
                },
            };
        }
    }
    async getAuditById(auditId) {
        try {
            const audit = await this.prisma.auditRequest.findUnique({
                where: { id: auditId },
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
            if (!audit) {
                throw new common_1.NotFoundException('Audit not found');
            }
            return {
                id: audit.id,
                auditType: audit.auditType,
                entityId: audit.entityId,
                entityType: audit.entityType,
                title: `Audit for ${audit.entityType}`,
                description: audit.description,
                priority: create_audit_dto_1.AuditPriority.MEDIUM,
                status: audit.status,
                requestedBy: audit.requestedById,
                assignedTo: audit.assignedAuditorId,
                requestedCompletionDate: audit.auditDate,
                auditCriteria: [],
                createdDate: audit.createdAt,
                lastUpdated: audit.updatedAt,
            };
        }
        catch (error) {
            this.logger.error('Error fetching audit by ID:', error);
            throw error;
        }
    }
    async assignAuditor(auditId, auditorId, assignedBy, expectedCompletionDate, workloadHours, specialNotes) {
        try {
            const audit = await this.prisma.auditRequest.findUnique({
                where: { id: auditId }
            });
            if (!audit) {
                throw new common_1.NotFoundException('Audit not found');
            }
            if (audit.status !== 'PENDING') {
                throw new common_1.BadRequestException('Audit is not in pending status');
            }
            await this.prisma.auditRequest.update({
                where: { id: auditId },
                data: {
                    assignedAuditorId: auditorId,
                    status: 'ASSIGNED',
                }
            });
            this.logger.log(`Audit ${auditId} assigned to auditor ${auditorId}`);
            return {
                id: `assignment_${Date.now()}`,
                auditId,
                auditorId,
                assignedBy,
                assignedDate: new Date(),
                expectedCompletionDate,
                status: 'ASSIGNED',
                workloadHours,
                specialNotes,
            };
        }
        catch (error) {
            this.logger.error('Error assigning auditor:', error);
            throw error;
        }
    }
    async acceptAuditAssignment(auditorId, auditId) {
        try {
            const audit = await this.prisma.auditRequest.findUnique({
                where: { id: auditId }
            });
            if (!audit) {
                throw new common_1.NotFoundException('Audit not found');
            }
            if (audit.assignedAuditorId !== auditorId) {
                throw new common_1.BadRequestException('You are not assigned to this audit');
            }
            if (audit.status !== 'ASSIGNED') {
                throw new common_1.BadRequestException('Audit is not in assigned status');
            }
            await this.prisma.auditRequest.update({
                where: { id: auditId },
                data: { status: 'IN_PROGRESS' }
            });
            this.logger.log(`Audit assignment accepted: ${auditId} by ${auditorId}`);
            return {
                id: `assignment_${Date.now()}`,
                auditId,
                auditorId,
                assignedBy: audit.requestedById,
                assignedDate: audit.createdAt,
                acceptedDate: new Date(),
                expectedCompletionDate: audit.auditDate,
                status: 'ACCEPTED',
            };
        }
        catch (error) {
            this.logger.error('Error accepting audit assignment:', error);
            throw error;
        }
    }
    async submitAuditFindings(auditorId, auditId, findingsDto) {
        try {
            const audit = await this.prisma.auditRequest.findUnique({
                where: { id: auditId }
            });
            if (!audit) {
                throw new common_1.NotFoundException('Audit not found');
            }
            if (audit.assignedAuditorId !== auditorId) {
                throw new common_1.BadRequestException('You are not assigned to this audit');
            }
            if (audit.status !== 'IN_PROGRESS') {
                throw new common_1.BadRequestException('Audit is not in progress');
            }
            await this.prisma.auditRequest.update({
                where: { id: auditId },
                data: { status: 'COMPLETED' }
            });
            const findings = {
                auditId,
                auditorId,
                decision: findingsDto.decision,
                overallScore: findingsDto.overallScore,
                executiveSummary: findingsDto.executiveSummary,
                findings: findingsDto.findings,
                criterionResults: findingsDto.criterionResults,
                approvalConditions: findingsDto.approvalConditions,
                requiredCorrections: findingsDto.requiredCorrections,
                recommendations: findingsDto.recommendations,
                additionalNotes: findingsDto.additionalNotes,
                supportingDocuments: findingsDto.supportingDocuments,
                submissionDate: new Date(),
            };
            this.logger.log(`Audit findings submitted: ${auditId} by ${auditorId}`);
            return findings;
        }
        catch (error) {
            this.logger.error('Error submitting audit findings:', error);
            throw error;
        }
    }
    async getAuditFindings(auditId) {
        try {
            const audit = await this.prisma.auditRequest.findUnique({
                where: { id: auditId }
            });
            if (!audit) {
                throw new common_1.NotFoundException('Audit not found');
            }
            const findings = await this.prisma.auditFindings.findFirst({
                where: { auditId },
                orderBy: { submissionDate: 'desc' },
            });
            if (!findings) {
                return null;
            }
            return {
                auditId: findings.auditId,
                auditorId: findings.auditorId,
                decision: findings.decision,
                overallScore: findings.overallScore,
                executiveSummary: findings.executiveSummary,
                findings: JSON.parse(findings.findings || '[]'),
                criterionResults: JSON.parse(findings.criterionResults || '[]'),
                approvalConditions: findings.approvalConditions ? JSON.parse(findings.approvalConditions) : undefined,
                requiredCorrections: findings.requiredCorrections ? JSON.parse(findings.requiredCorrections) : undefined,
                recommendations: findings.recommendations ? JSON.parse(findings.recommendations) : undefined,
                additionalNotes: findings.additionalNotes,
                supportingDocuments: findings.supportingDocuments ? JSON.parse(findings.supportingDocuments) : undefined,
                submissionDate: findings.submissionDate,
            };
        }
        catch (error) {
            this.logger.error('Error fetching audit findings:', error);
            return null;
        }
    }
    async getAuditHistory(entityId, entityType) {
        try {
            const audits = await this.prisma.auditRequest.findMany({
                where: {
                    entityId,
                    entityType,
                },
                orderBy: { createdAt: 'desc' },
            });
            return audits.map(audit => ({
                id: audit.id,
                auditType: audit.auditType,
                entityId: audit.entityId,
                entityType: audit.entityType,
                title: `Audit for ${audit.entityType}`,
                description: audit.description,
                priority: create_audit_dto_1.AuditPriority.MEDIUM,
                status: audit.status,
                requestedBy: audit.requestedById,
                assignedTo: audit.assignedAuditorId,
                requestedCompletionDate: audit.auditDate,
                createdDate: audit.createdAt,
                lastUpdated: audit.updatedAt,
            }));
        }
        catch (error) {
            this.logger.error('Error getting audit history:', error);
            throw new common_1.BadRequestException('Failed to get audit history');
        }
    }
    async getAuditStats(auditorId) {
        try {
            const [totalAudits, pendingAudits, inProgressAudits, completedAudits, totalRetirementVerifications, pendingRetirementVerifications, verifiedRetirements,] = await Promise.all([
                this.prisma.auditRequest.count(),
                this.prisma.auditRequest.count({ where: { status: 'PENDING' } }),
                this.prisma.auditRequest.count({ where: { status: 'IN_PROGRESS' } }),
                this.prisma.auditRequest.count({ where: { status: 'COMPLETED' } }),
                this.prisma.retirementRequest.count(),
                this.prisma.retirementRequest.count({ where: { status: 'PENDING' } }),
                this.prisma.retirementRequest.count({ where: { status: 'APPROVED' } }),
            ]);
            return {
                totalAudits,
                pendingAudits,
                inProgressAudits,
                completedAudits,
                totalRetirementVerifications,
                pendingRetirementVerifications,
                verifiedRetirements,
                averageAuditTime: 7,
            };
        }
        catch (error) {
            this.logger.error('Error fetching audit stats:', error);
            return {
                totalAudits: 0,
                pendingAudits: 0,
                inProgressAudits: 0,
                completedAudits: 0,
                totalRetirementVerifications: 0,
                pendingRetirementVerifications: 0,
                verifiedRetirements: 0,
                averageAuditTime: 0,
            };
        }
    }
    async cancelAudit(auditId, reason) {
        try {
            const audit = await this.prisma.auditRequest.findUnique({
                where: { id: auditId }
            });
            if (!audit) {
                throw new common_1.NotFoundException('Audit not found');
            }
            if (audit.status === 'COMPLETED') {
                throw new common_1.BadRequestException('Cannot cancel completed audit');
            }
            await this.prisma.auditRequest.update({
                where: { id: auditId },
                data: { status: 'CANCELLED' }
            });
            this.logger.log(`Audit cancelled: ${auditId}, Reason: ${reason}`);
            return {
                id: audit.id,
                auditType: audit.auditType,
                entityId: audit.entityId,
                entityType: audit.entityType,
                title: `Audit for ${audit.entityType}`,
                description: audit.description,
                priority: create_audit_dto_1.AuditPriority.MEDIUM,
                status: 'CANCELLED',
                requestedBy: audit.requestedById,
                assignedTo: audit.assignedAuditorId,
                requestedCompletionDate: audit.auditDate,
                auditCriteria: [],
                createdDate: audit.createdAt,
                lastUpdated: audit.updatedAt,
            };
        }
        catch (error) {
            this.logger.error('Error cancelling audit:', error);
            throw error;
        }
    }
};
exports.AuditsService = AuditsService;
exports.AuditsService = AuditsService = AuditsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [storage_service_1.StorageService,
        notifications_service_1.NotificationsService,
        prisma_service_1.PrismaService])
], AuditsService);
//# sourceMappingURL=audits.service.js.map