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
exports.RetirementController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const retirement_service_1 = require("./retirement.service");
const request_retirement_dto_1 = require("./dto/request-retirement.dto");
let RetirementController = class RetirementController {
    constructor(retirementService) {
        this.retirementService = retirementService;
    }
    async requestRetirement(requestRetirementDto, files) {
        const result = await this.retirementService.requestRetirement('mock-company-id', requestRetirementDto, files);
        return {
            success: true,
            message: 'Retirement request submitted successfully',
            data: result,
        };
    }
    async getRetirementRequests(page, limit, companyId) {
        const result = await this.retirementService.getRetirementRequests(companyId, undefined, page, limit);
        return {
            success: true,
            data: result,
        };
    }
    async getRetirementRequestById(requestId) {
        const result = await this.retirementService.getRetirementRequestById(requestId);
        return {
            success: true,
            data: result,
        };
    }
    async assignAuditor(requestId, body) {
        const result = await this.retirementService.assignAuditor(requestId, body.auditorId);
        return {
            success: true,
            message: 'Auditor assigned successfully',
            data: result,
        };
    }
    async submitAuditReview(requestId, body) {
        const result = await this.retirementService.submitAuditReview(requestId, 'mock-auditor-id', body.decision, body.auditNotes);
        return {
            success: true,
            message: 'Audit review submitted successfully',
            data: result,
        };
    }
    async getRetirementCertificates(page, limit, companyId) {
        const result = await this.retirementService.getRetirementCertificates(companyId, page, limit);
        return {
            success: true,
            data: result,
        };
    }
    async getRetirementCertificateById(certificateId) {
        const result = await this.retirementService.getRetirementCertificateById(certificateId);
        return {
            success: true,
            data: result,
        };
    }
    async getRetirementStats(companyId) {
        const result = await this.retirementService.getRetirementStats();
        return {
            success: true,
            data: result,
        };
    }
};
exports.RetirementController = RetirementController;
__decorate([
    (0, common_1.Post)('request'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('supportingDocuments', 10)),
    (0, swagger_1.ApiOperation)({
        summary: 'Request credit retirement',
        description: 'Submit a request to retire carbon credits with supporting documentation',
    }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        description: 'Retirement request details and supporting documents',
        schema: {
            type: 'object',
            properties: {
                tokenizedCreditId: { type: 'string', example: 'tkn_xyz789' },
                creditsToRetire: { type: 'number', example: 1000 },
                emissionsReportId: { type: 'string', example: 'emi_abc123' },
                retirementReason: {
                    type: 'string',
                    example: 'Offsetting company emissions for Q4 2024'
                },
                retirementJustification: {
                    type: 'string',
                    example: 'Retiring credits to offset 1000 tCO2e of Scope 1 and 2 emissions from our manufacturing operations'
                },
                supportingDocuments: {
                    type: 'array',
                    items: { type: 'string', format: 'binary' },
                    description: 'Supporting documents (PDF, Excel, etc.)',
                },
                metadata: { type: 'object' },
            },
            required: ['tokenizedCreditId', 'creditsToRetire', 'retirementReason'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
        description: 'Retirement request submitted successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Retirement request submitted successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        companyId: { type: 'string' },
                        tokenizedCreditId: { type: 'string' },
                        creditsToRetire: { type: 'number' },
                        retirementReason: { type: 'string' },
                        status: { type: 'string', example: 'SUBMITTED' },
                        requestDate: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [request_retirement_dto_1.RequestRetirementDto, Array]),
    __metadata("design:returntype", Promise)
], RetirementController.prototype, "requestRetirement", null);
__decorate([
    (0, common_1.Get)('requests'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get retirement requests',
        description: 'Retrieve retirement requests with optional company filtering',
    }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, example: 1 }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, example: 10 }),
    (0, swagger_1.ApiQuery)({ name: 'companyId', required: false, type: String, description: 'Filter by company ID' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Retirement requests retrieved successfully',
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
                                    companyId: { type: 'string' },
                                    tokenizedCreditId: { type: 'string' },
                                    creditsToRetire: { type: 'number' },
                                    retirementReason: { type: 'string' },
                                    status: { type: 'string' },
                                    auditorId: { type: 'string' },
                                    requestDate: { type: 'string', format: 'date-time' },
                                    approvalDate: { type: 'string', format: 'date-time' },
                                    blockchainBurnTxHash: { type: 'string' },
                                    certificateId: { type: 'string' },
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
    __param(2, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String]),
    __metadata("design:returntype", Promise)
], RetirementController.prototype, "getRetirementRequests", null);
__decorate([
    (0, common_1.Get)('requests/:requestId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get retirement request details',
        description: 'Retrieve detailed information about a specific retirement request',
    }),
    (0, swagger_1.ApiParam)({ name: 'requestId', description: 'Request ID', example: 'ret_abc123' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Retirement request details retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        companyId: { type: 'string' },
                        tokenizedCreditId: { type: 'string' },
                        emissionsReportId: { type: 'string' },
                        creditsToRetire: { type: 'number' },
                        retirementReason: { type: 'string' },
                        retirementJustification: { type: 'string' },
                        supportingDocuments: { type: 'array', items: { type: 'string' } },
                        status: { type: 'string' },
                        auditorId: { type: 'string' },
                        auditNotes: { type: 'string' },
                        requestDate: { type: 'string', format: 'date-time' },
                        approvalDate: { type: 'string', format: 'date-time' },
                        blockchainBurnTxHash: { type: 'string' },
                        certificateId: { type: 'string' },
                        metadata: { type: 'object' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('requestId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RetirementController.prototype, "getRetirementRequestById", null);
__decorate([
    (0, common_1.Put)('requests/:requestId/assign-auditor'),
    (0, swagger_1.ApiOperation)({
        summary: 'Assign auditor to retirement request (Admin only)',
        description: 'Assign an auditor to review a retirement request',
    }),
    (0, swagger_1.ApiParam)({ name: 'requestId', description: 'Request ID', example: 'ret_abc123' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                auditorId: { type: 'string', example: 'auditor-uuid' },
            },
            required: ['auditorId'],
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
                        auditorId: { type: 'string' },
                        status: { type: 'string', example: 'IN_REVIEW' },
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
], RetirementController.prototype, "assignAuditor", null);
__decorate([
    (0, common_1.Put)('requests/:requestId/review'),
    (0, swagger_1.ApiOperation)({
        summary: 'Submit audit review (Auditor only)',
        description: 'Submit audit review decision for a retirement request',
    }),
    (0, swagger_1.ApiParam)({ name: 'requestId', description: 'Request ID', example: 'ret_abc123' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                decision: {
                    type: 'string',
                    enum: ['APPROVE', 'REJECT', 'REQUEST_CORRECTIONS'],
                    example: 'APPROVE'
                },
                auditNotes: {
                    type: 'string',
                    example: 'All documentation verified. Emissions calculations are accurate.'
                },
                correctionsRequested: {
                    type: 'object',
                    example: { missingDocuments: ['updated-emissions-report.pdf'] }
                },
            },
            required: ['decision'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Audit review submitted successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Audit review submitted successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        status: { type: 'string', example: 'APPROVED' },
                        auditNotes: { type: 'string' },
                        approvalDate: { type: 'string', format: 'date-time' },
                        blockchainBurnTxHash: { type: 'string' },
                        certificateId: { type: 'string' },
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
], RetirementController.prototype, "submitAuditReview", null);
__decorate([
    (0, common_1.Get)('certificates'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get retirement certificates',
        description: 'Retrieve retirement certificates with optional company filtering',
    }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, example: 1 }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, example: 10 }),
    (0, swagger_1.ApiQuery)({ name: 'companyId', required: false, type: String, description: 'Filter by company ID' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Retirement certificates retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        certificates: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    certificateNumber: { type: 'string', example: 'RET-1672531200-ABC12345' },
                                    companyId: { type: 'string' },
                                    creditsRetired: { type: 'number' },
                                    companyEmissionsOffset: { type: 'number' },
                                    blockchainBurnTxHash: { type: 'string' },
                                    certificateIpfsHash: { type: 'string' },
                                    issueDate: { type: 'string', format: 'date-time' },
                                    retirementRequestId: { type: 'string' },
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
    __param(2, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String]),
    __metadata("design:returntype", Promise)
], RetirementController.prototype, "getRetirementCertificates", null);
__decorate([
    (0, common_1.Get)('certificates/:certificateId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get retirement certificate details',
        description: 'Retrieve detailed information about a specific retirement certificate',
    }),
    (0, swagger_1.ApiParam)({ name: 'certificateId', description: 'Certificate ID', example: 'ret_cert123' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Retirement certificate details retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        certificateNumber: { type: 'string' },
                        companyId: { type: 'string' },
                        retirementRequestId: { type: 'string' },
                        creditsRetired: { type: 'number' },
                        companyEmissionsOffset: { type: 'number' },
                        blockchainBurnTxHash: { type: 'string' },
                        registryRetirementReference: { type: 'string' },
                        certificateIpfsHash: { type: 'string' },
                        issueDate: { type: 'string', format: 'date-time' },
                        certificateData: { type: 'object' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('certificateId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RetirementController.prototype, "getRetirementCertificateById", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get retirement statistics',
        description: 'Retrieve comprehensive retirement statistics and trends',
    }),
    (0, swagger_1.ApiQuery)({ name: 'companyId', required: false, type: String, description: 'Filter by company ID' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Retirement statistics retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        totalRequests: { type: 'number', example: 45 },
                        completedRetirements: { type: 'number', example: 32 },
                        pendingRequests: { type: 'number', example: 5 },
                        inReviewRequests: { type: 'number', example: 3 },
                        approvedRequests: { type: 'number', example: 2 },
                        rejectedRequests: { type: 'number', example: 3 },
                        totalCreditsRetired: { type: 'number', example: 125000 },
                        totalEmissionsOffset: { type: 'number', example: 125000 },
                        totalCertificates: { type: 'number', example: 32 },
                        retirementTrend: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    month: { type: 'string', example: '2024-01' },
                                    credits: { type: 'number', example: 12500 },
                                },
                            },
                        },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RetirementController.prototype, "getRetirementStats", null);
exports.RetirementController = RetirementController = __decorate([
    (0, swagger_1.ApiTags)('Retirement'),
    (0, common_1.Controller)('retirement'),
    __metadata("design:paramtypes", [retirement_service_1.RetirementService])
], RetirementController);
//# sourceMappingURL=retirement.controller.js.map