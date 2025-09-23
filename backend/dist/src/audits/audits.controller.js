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
exports.AuditsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const audits_service_1 = require("./audits.service");
const create_audit_dto_1 = require("./dto/create-audit.dto");
const submit_audit_findings_dto_1 = require("./dto/submit-audit-findings.dto");
let AuditsController = class AuditsController {
    constructor(auditsService) {
        this.auditsService = auditsService;
    }
    async createAudit(createAuditDto) {
        const result = await this.auditsService.createAudit('mock-requester-id', createAuditDto);
        return {
            success: true,
            message: 'Audit request created successfully',
            data: result,
        };
    }
    async getAudits(page, limit, assignedTo, status, auditType, priority) {
        const result = await this.auditsService.getAudits(assignedTo, status, auditType, priority, page, limit);
        return {
            success: true,
            data: result,
        };
    }
    async getAuditStats(auditorId) {
        try {
            const result = await this.auditsService.getAuditStats(auditorId);
            return {
                success: true,
                data: result,
            };
        }
        catch (error) {
            console.error('Error in getAuditStats controller:', error);
            return {
                success: false,
                error: error.message,
                data: {
                    totalAudits: 0,
                    pendingAudits: 0,
                    inProgressAudits: 0,
                    completedAudits: 0,
                    totalRetirementVerifications: 0,
                    pendingRetirementVerifications: 0,
                    verifiedRetirements: 0,
                    averageAuditTime: 0,
                },
            };
        }
    }
    async getAuditById(auditId) {
        const result = await this.auditsService.getAuditById(auditId);
        return {
            success: true,
            data: result,
        };
    }
    async assignAuditor(auditId, body) {
        const result = await this.auditsService.assignAuditor(auditId, body.auditorId, 'mock-admin-id', new Date(body.expectedCompletionDate), body.workloadHours, body.specialNotes);
        return {
            success: true,
            message: 'Auditor assigned successfully',
            data: result,
        };
    }
    async acceptAuditAssignment(auditId) {
        const result = await this.auditsService.acceptAuditAssignment('mock-auditor-id', auditId);
        return {
            success: true,
            message: 'Audit assignment accepted successfully',
            data: result,
        };
    }
    async submitAuditFindings(auditId, submitAuditFindingsDto, files) {
        const result = await this.auditsService.submitAuditFindings('mock-auditor-id', auditId, submitAuditFindingsDto);
        return {
            success: true,
            message: 'Audit findings submitted successfully',
            data: result,
        };
    }
    async getAuditFindings(auditId) {
        const result = await this.auditsService.getAuditFindings(auditId);
        return {
            success: true,
            data: result,
        };
    }
    async getAuditHistory(entityId, entityType) {
        const result = await this.auditsService.getAuditHistory(entityId, entityType);
        return {
            success: true,
            data: result,
        };
    }
    async cancelAudit(auditId, body) {
        const result = await this.auditsService.cancelAudit(auditId, body.reason);
        return {
            success: true,
            message: 'Audit cancelled successfully',
            data: result,
        };
    }
};
exports.AuditsController = AuditsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Create audit request',
        description: 'Create a new audit request for project validation, emissions verification, etc.',
    }),
    (0, swagger_1.ApiBody)({
        description: 'Audit request details',
        schema: {
            type: 'object',
            properties: {
                auditType: {
                    type: 'string',
                    enum: Object.values(create_audit_dto_1.AuditType),
                    example: 'PROJECT_VALIDATION'
                },
                entityId: { type: 'string', example: 'proj_abc123' },
                entityType: { type: 'string', example: 'PROJECT' },
                title: { type: 'string', example: 'Solar Farm Project Validation' },
                description: { type: 'string', example: 'Comprehensive validation of solar farm project documentation and methodology' },
                priority: {
                    type: 'string',
                    enum: Object.values(create_audit_dto_1.AuditPriority),
                    example: 'HIGH'
                },
                requestedCompletionDate: { type: 'string', format: 'date', example: '2024-12-31' },
                auditCriteria: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            criterion: { type: 'string', example: 'Document Completeness' },
                            description: { type: 'string', example: 'All required documents are present and valid' },
                            weight: { type: 'number', example: 8 },
                            required: { type: 'boolean', example: true },
                        },
                    },
                },
                specialInstructions: { type: 'string', example: 'Please pay special attention to emission calculations' },
                metadata: { type: 'object' },
            },
            required: ['auditType', 'entityId', 'entityType', 'title', 'priority', 'requestedCompletionDate', 'auditCriteria'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
        description: 'Audit request created successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Audit request created successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        auditType: { type: 'string' },
                        entityId: { type: 'string' },
                        title: { type: 'string' },
                        priority: { type: 'string' },
                        status: { type: 'string', example: 'PENDING' },
                        requestedCompletionDate: { type: 'string', format: 'date-time' },
                        createdDate: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_audit_dto_1.CreateAuditDto]),
    __metadata("design:returntype", Promise)
], AuditsController.prototype, "createAudit", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Get audits',
        description: 'Retrieve audits with optional filtering by auditor, status, type, and priority',
    }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, example: 1 }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, example: 10 }),
    (0, swagger_1.ApiQuery)({ name: 'assignedTo', required: false, type: String, description: 'Filter by assigned auditor ID' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, type: String, enum: ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] }),
    (0, swagger_1.ApiQuery)({ name: 'auditType', required: false, enum: create_audit_dto_1.AuditType, description: 'Filter by audit type' }),
    (0, swagger_1.ApiQuery)({ name: 'priority', required: false, enum: create_audit_dto_1.AuditPriority, description: 'Filter by priority' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Audits retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        audits: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    auditType: { type: 'string' },
                                    entityId: { type: 'string' },
                                    entityType: { type: 'string' },
                                    title: { type: 'string' },
                                    priority: { type: 'string' },
                                    status: { type: 'string' },
                                    assignedTo: { type: 'string' },
                                    requestedCompletionDate: { type: 'string', format: 'date-time' },
                                    createdDate: { type: 'string', format: 'date-time' },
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
    __param(2, (0, common_1.Query)('assignedTo')),
    __param(3, (0, common_1.Query)('status')),
    __param(4, (0, common_1.Query)('auditType')),
    __param(5, (0, common_1.Query)('priority')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, String, String, String]),
    __metadata("design:returntype", Promise)
], AuditsController.prototype, "getAudits", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get audit statistics',
        description: 'Retrieve comprehensive audit statistics and metrics',
    }),
    (0, swagger_1.ApiQuery)({ name: 'auditorId', required: false, type: String, description: 'Filter by auditor ID' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Audit statistics retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        totalAudits: { type: 'number', example: 150 },
                        pendingAudits: { type: 'number', example: 25 },
                        assignedAudits: { type: 'number', example: 15 },
                        inProgressAudits: { type: 'number', example: 20 },
                        completedAudits: { type: 'number', example: 85 },
                        cancelledAudits: { type: 'number', example: 5 },
                        avgCompletionTime: { type: 'number', example: 7.5 },
                        auditTypeBreakdown: { type: 'object' },
                        priorityBreakdown: { type: 'object' },
                        decisionBreakdown: { type: 'object' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Query)('auditorId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AuditsController.prototype, "getAuditStats", null);
__decorate([
    (0, common_1.Get)(':auditId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get audit details',
        description: 'Retrieve detailed information about a specific audit',
    }),
    (0, swagger_1.ApiParam)({ name: 'auditId', description: 'Audit ID', example: 'aud_abc123' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Audit details retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        auditType: { type: 'string' },
                        entityId: { type: 'string' },
                        entityType: { type: 'string' },
                        title: { type: 'string' },
                        description: { type: 'string' },
                        priority: { type: 'string' },
                        status: { type: 'string' },
                        requestedBy: { type: 'string' },
                        assignedTo: { type: 'string' },
                        requestedCompletionDate: { type: 'string', format: 'date-time' },
                        actualCompletionDate: { type: 'string', format: 'date-time' },
                        auditCriteria: { type: 'array' },
                        specialInstructions: { type: 'string' },
                        createdDate: { type: 'string', format: 'date-time' },
                        lastUpdated: { type: 'string', format: 'date-time' },
                        metadata: { type: 'object' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('auditId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AuditsController.prototype, "getAuditById", null);
__decorate([
    (0, common_1.Put)(':auditId/assign'),
    (0, swagger_1.ApiOperation)({
        summary: 'Assign auditor to audit (Admin only)',
        description: 'Assign a specific auditor to perform the audit',
    }),
    (0, swagger_1.ApiParam)({ name: 'auditId', description: 'Audit ID', example: 'aud_abc123' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                auditorId: { type: 'string', example: 'auditor-uuid' },
                expectedCompletionDate: { type: 'string', format: 'date', example: '2024-12-31' },
                workloadHours: { type: 'number', example: 40 },
                specialNotes: { type: 'string', example: 'Urgent audit - please prioritize' },
            },
            required: ['auditorId', 'expectedCompletionDate'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Auditor assigned successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Auditor assigned successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        auditId: { type: 'string' },
                        auditorId: { type: 'string' },
                        assignedDate: { type: 'string', format: 'date-time' },
                        expectedCompletionDate: { type: 'string', format: 'date-time' },
                        status: { type: 'string', example: 'ASSIGNED' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('auditId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AuditsController.prototype, "assignAuditor", null);
__decorate([
    (0, common_1.Put)(':auditId/accept'),
    (0, swagger_1.ApiOperation)({
        summary: 'Accept audit assignment (Auditor only)',
        description: 'Accept an assigned audit and start the audit process',
    }),
    (0, swagger_1.ApiParam)({ name: 'auditId', description: 'Audit ID', example: 'aud_abc123' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Audit assignment accepted successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Audit assignment accepted successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        auditId: { type: 'string' },
                        auditorId: { type: 'string' },
                        status: { type: 'string', example: 'ACCEPTED' },
                        acceptedDate: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('auditId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AuditsController.prototype, "acceptAuditAssignment", null);
__decorate([
    (0, common_1.Post)(':auditId/findings'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('supportingDocuments', 10)),
    (0, swagger_1.ApiOperation)({
        summary: 'Submit audit findings (Auditor only)',
        description: 'Submit comprehensive audit findings with decision and supporting evidence',
    }),
    (0, swagger_1.ApiParam)({ name: 'auditId', description: 'Audit ID', example: 'aud_abc123' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        description: 'Audit findings and supporting documents',
        schema: {
            type: 'object',
            properties: {
                decision: {
                    type: 'string',
                    enum: Object.values(submit_audit_findings_dto_1.AuditDecision),
                    example: 'APPROVED'
                },
                overallScore: { type: 'number', example: 85.5 },
                executiveSummary: {
                    type: 'string',
                    example: 'Project meets all major requirements with minor documentation gaps'
                },
                findings: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            title: { type: 'string', example: 'Missing Verification Document' },
                            description: { type: 'string' },
                            severity: { type: 'string', enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFORMATIONAL'] },
                            relatedCriterion: { type: 'string' },
                            evidence: { type: 'string' },
                            recommendedAction: { type: 'string' },
                            correctionDueDate: { type: 'string', format: 'date' },
                        },
                    },
                },
                criterionResults: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            criterion: { type: 'string' },
                            passed: { type: 'boolean' },
                            score: { type: 'number' },
                            comments: { type: 'string' },
                        },
                    },
                },
                approvalConditions: { type: 'array', items: { type: 'string' } },
                requiredCorrections: { type: 'array', items: { type: 'string' } },
                recommendations: { type: 'array', items: { type: 'string' } },
                additionalNotes: { type: 'string' },
                supportingDocuments: {
                    type: 'array',
                    items: { type: 'string', format: 'binary' },
                    description: 'Supporting evidence files',
                },
            },
            required: ['decision', 'overallScore', 'executiveSummary', 'findings', 'criterionResults'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
        description: 'Audit findings submitted successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Audit findings submitted successfully' },
                data: {
                    type: 'object',
                    properties: {
                        auditId: { type: 'string' },
                        auditorId: { type: 'string' },
                        decision: { type: 'string', example: 'APPROVED' },
                        overallScore: { type: 'number', example: 85.5 },
                        submissionDate: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('auditId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, submit_audit_findings_dto_1.SubmitAuditFindingsDto, Array]),
    __metadata("design:returntype", Promise)
], AuditsController.prototype, "submitAuditFindings", null);
__decorate([
    (0, common_1.Get)(':auditId/findings'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get audit findings',
        description: 'Retrieve detailed audit findings and results',
    }),
    (0, swagger_1.ApiParam)({ name: 'auditId', description: 'Audit ID', example: 'aud_abc123' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Audit findings retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        auditId: { type: 'string' },
                        auditorId: { type: 'string' },
                        decision: { type: 'string' },
                        overallScore: { type: 'number' },
                        executiveSummary: { type: 'string' },
                        findings: { type: 'array' },
                        criterionResults: { type: 'array' },
                        approvalConditions: { type: 'array', items: { type: 'string' } },
                        requiredCorrections: { type: 'array', items: { type: 'string' } },
                        recommendations: { type: 'array', items: { type: 'string' } },
                        additionalNotes: { type: 'string' },
                        supportingDocuments: { type: 'array', items: { type: 'string' } },
                        submissionDate: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('auditId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AuditsController.prototype, "getAuditFindings", null);
__decorate([
    (0, common_1.Get)('entity/:entityId/history'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get audit history for entity',
        description: 'Retrieve complete audit history for a specific entity (project, report, etc.)',
    }),
    (0, swagger_1.ApiParam)({ name: 'entityId', description: 'Entity ID', example: 'proj_abc123' }),
    (0, swagger_1.ApiQuery)({ name: 'entityType', required: false, type: String, description: 'Filter by entity type' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Audit history retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            id: { type: 'string' },
                            auditType: { type: 'string' },
                            title: { type: 'string' },
                            status: { type: 'string' },
                            assignedTo: { type: 'string' },
                            createdDate: { type: 'string', format: 'date-time' },
                            actualCompletionDate: { type: 'string', format: 'date-time' },
                            findings: { type: 'object', nullable: true },
                        },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('entityId')),
    __param(1, (0, common_1.Query)('entityType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AuditsController.prototype, "getAuditHistory", null);
__decorate([
    (0, common_1.Put)(':auditId/cancel'),
    (0, swagger_1.ApiOperation)({
        summary: 'Cancel audit (Admin only)',
        description: 'Cancel an audit request with reason',
    }),
    (0, swagger_1.ApiParam)({ name: 'auditId', description: 'Audit ID', example: 'aud_abc123' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                reason: { type: 'string', example: 'Project cancelled by client' },
            },
            required: ['reason'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Audit cancelled successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Audit cancelled successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        status: { type: 'string', example: 'CANCELLED' },
                        lastUpdated: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('auditId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AuditsController.prototype, "cancelAudit", null);
exports.AuditsController = AuditsController = __decorate([
    (0, swagger_1.ApiTags)('Audits'),
    (0, common_1.Controller)('audits'),
    __metadata("design:paramtypes", [audits_service_1.AuditsService])
], AuditsController);
//# sourceMappingURL=audits.controller.js.map