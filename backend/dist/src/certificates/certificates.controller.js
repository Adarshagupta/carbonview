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
exports.CertificatesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const certificates_service_1 = require("./certificates.service");
const create_certificate_dto_1 = require("./dto/create-certificate.dto");
const verify_certificate_dto_1 = require("./dto/verify-certificate.dto");
let CertificatesController = class CertificatesController {
    constructor(certificatesService) {
        this.certificatesService = certificatesService;
    }
    async createCertificate(createCertificateDto) {
        const result = await this.certificatesService.createCertificate('mock-issuer-id', createCertificateDto);
        return {
            success: true,
            message: 'Certificate created successfully',
            data: result,
        };
    }
    async getCertificates(page, limit, recipientId, certificateType, status) {
        const result = await this.certificatesService.getCertificates(recipientId, certificateType, status, page, limit);
        return {
            success: true,
            data: result,
        };
    }
    async getCertificateById(certificateId) {
        const result = await this.certificatesService.getCertificateById(certificateId);
        return {
            success: true,
            data: result,
        };
    }
    async getCertificateByNumber(certificateNumber) {
        const result = await this.certificatesService.getCertificateByNumber(certificateNumber);
        return {
            success: true,
            data: result,
        };
    }
    async verifyCertificate(verifyCertificateDto, req) {
        const verifierIpAddress = req.ip || req.connection.remoteAddress || 'unknown';
        const result = await this.certificatesService.verifyCertificate(verifyCertificateDto.certificateIdentifier);
        return {
            success: true,
            data: result,
        };
    }
    async updateCertificateStatus(certificateId, updateCertificateStatusDto) {
        const result = await this.certificatesService.updateCertificateStatus(certificateId, updateCertificateStatusDto.status, updateCertificateStatusDto.reason);
        return {
            success: true,
            message: 'Certificate status updated successfully',
            data: result,
        };
    }
    async getCertificateTemplates(certificateType) {
        const result = await this.certificatesService.getCertificateTemplates();
        return {
            success: true,
            data: result,
        };
    }
    async getCertificateStats(recipientId) {
        const result = await this.certificatesService.getCertificateStats();
        return {
            success: true,
            data: result,
        };
    }
};
exports.CertificatesController = CertificatesController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Create certificate',
        description: 'Generate a new certificate for various types (retirement, issuance, verification, etc.)',
    }),
    (0, swagger_1.ApiBody)({
        description: 'Certificate creation details',
        schema: {
            type: 'object',
            properties: {
                certificateType: {
                    type: 'string',
                    enum: Object.values(create_certificate_dto_1.CertificateType),
                    example: 'RETIREMENT'
                },
                title: { type: 'string', example: 'Carbon Credit Retirement Certificate' },
                entityId: { type: 'string', example: 'ret_abc123' },
                entityType: { type: 'string', example: 'RETIREMENT_REQUEST' },
                recipientId: { type: 'string', example: 'company-uuid' },
                recipientName: { type: 'string', example: 'Green Energy Corp' },
                creditsAmount: { type: 'number', example: 1000 },
                validityPeriodDays: { type: 'number', example: 365 },
                certificateData: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            field: { type: 'string', example: 'projectName' },
                            value: { example: 'Solar Farm Project Alpha' },
                            label: { type: 'string', example: 'Project Name' },
                            verified: { type: 'boolean', example: true },
                        },
                    },
                },
                registryReference: { type: 'string', example: 'VCS-001-2024' },
                blockchainTxHash: { type: 'string', example: '0x123...abc' },
                issuingAuthority: { type: 'string', example: 'Carbon Credit Marketplace Platform' },
                authorizedSignatory: { type: 'string', example: 'Chief Verification Officer' },
                metadata: { type: 'object' },
            },
            required: [
                'certificateType', 'title', 'entityId', 'entityType',
                'recipientId', 'recipientName', 'creditsAmount', 'validityPeriodDays',
                'certificateData', 'issuingAuthority', 'authorizedSignatory'
            ],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
        description: 'Certificate created successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Certificate created successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        certificateNumber: { type: 'string', example: 'RT-2024-123456-ABC' },
                        certificateType: { type: 'string' },
                        title: { type: 'string' },
                        recipientName: { type: 'string' },
                        creditsAmount: { type: 'number' },
                        status: { type: 'string', example: 'ISSUED' },
                        issueDate: { type: 'string', format: 'date-time' },
                        expiryDate: { type: 'string', format: 'date-time' },
                        verificationUrl: { type: 'string' },
                        certificateHash: { type: 'string' },
                        ipfsHash: { type: 'string' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_certificate_dto_1.CreateCertificateDto]),
    __metadata("design:returntype", Promise)
], CertificatesController.prototype, "createCertificate", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Get certificates',
        description: 'Retrieve certificates with optional filtering by recipient, type, and status',
    }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, example: 1 }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, example: 10 }),
    (0, swagger_1.ApiQuery)({ name: 'recipientId', required: false, type: String, description: 'Filter by recipient ID' }),
    (0, swagger_1.ApiQuery)({ name: 'certificateType', required: false, enum: create_certificate_dto_1.CertificateType, description: 'Filter by certificate type' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, enum: create_certificate_dto_1.CertificateStatus, description: 'Filter by status' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Certificates retrieved successfully',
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
                                    certificateNumber: { type: 'string' },
                                    certificateType: { type: 'string' },
                                    title: { type: 'string' },
                                    recipientName: { type: 'string' },
                                    creditsAmount: { type: 'number' },
                                    status: { type: 'string' },
                                    issueDate: { type: 'string', format: 'date-time' },
                                    expiryDate: { type: 'string', format: 'date-time' },
                                    verificationUrl: { type: 'string' },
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
    __param(2, (0, common_1.Query)('recipientId')),
    __param(3, (0, common_1.Query)('certificateType')),
    __param(4, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, String, String]),
    __metadata("design:returntype", Promise)
], CertificatesController.prototype, "getCertificates", null);
__decorate([
    (0, common_1.Get)(':certificateId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get certificate details',
        description: 'Retrieve detailed information about a specific certificate',
    }),
    (0, swagger_1.ApiParam)({ name: 'certificateId', description: 'Certificate ID', example: 'cert_abc123' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Certificate details retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        certificateNumber: { type: 'string' },
                        certificateType: { type: 'string' },
                        title: { type: 'string' },
                        entityId: { type: 'string' },
                        entityType: { type: 'string' },
                        recipientId: { type: 'string' },
                        recipientName: { type: 'string' },
                        creditsAmount: { type: 'number' },
                        status: { type: 'string' },
                        issueDate: { type: 'string', format: 'date-time' },
                        expiryDate: { type: 'string', format: 'date-time' },
                        certificateData: { type: 'array' },
                        registryReference: { type: 'string' },
                        blockchainTxHash: { type: 'string' },
                        issuingAuthority: { type: 'string' },
                        authorizedSignatory: { type: 'string' },
                        certificateHash: { type: 'string' },
                        ipfsHash: { type: 'string' },
                        verificationUrl: { type: 'string' },
                        qrCodeData: { type: 'string' },
                        lastUpdated: { type: 'string', format: 'date-time' },
                        metadata: { type: 'object' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('certificateId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CertificatesController.prototype, "getCertificateById", null);
__decorate([
    (0, common_1.Get)('number/:certificateNumber'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get certificate by number',
        description: 'Retrieve certificate information using certificate number',
    }),
    (0, swagger_1.ApiParam)({ name: 'certificateNumber', description: 'Certificate Number', example: 'RT-2024-123456-ABC' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Certificate retrieved successfully',
    }),
    __param(0, (0, common_1.Param)('certificateNumber')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CertificatesController.prototype, "getCertificateByNumber", null);
__decorate([
    (0, common_1.Post)('verify'),
    (0, swagger_1.ApiOperation)({
        summary: 'Verify certificate authenticity',
        description: 'Verify the authenticity and validity of a certificate using certificate number or hash',
    }),
    (0, swagger_1.ApiBody)({
        description: 'Certificate verification details',
        schema: {
            type: 'object',
            properties: {
                certificateIdentifier: {
                    type: 'string',
                    example: 'RT-2024-123456-ABC',
                    description: 'Certificate number or hash'
                },
                verificationContext: {
                    type: 'string',
                    example: 'Third-party verification request'
                },
            },
            required: ['certificateIdentifier'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Certificate verification completed',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        valid: { type: 'boolean', example: true },
                        verificationResult: {
                            type: 'string',
                            enum: ['VALID', 'INVALID', 'EXPIRED', 'REVOKED'],
                            example: 'VALID'
                        },
                        message: { type: 'string', example: 'Certificate is valid and authentic' },
                        certificate: {
                            type: 'object',
                            properties: {
                                certificateNumber: { type: 'string' },
                                certificateType: { type: 'string' },
                                recipientName: { type: 'string' },
                                creditsAmount: { type: 'number' },
                                issueDate: { type: 'string', format: 'date-time' },
                                expiryDate: { type: 'string', format: 'date-time' },
                                status: { type: 'string' },
                            },
                        },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [verify_certificate_dto_1.VerifyCertificateDto, Object]),
    __metadata("design:returntype", Promise)
], CertificatesController.prototype, "verifyCertificate", null);
__decorate([
    (0, common_1.Put)(':certificateId/status'),
    (0, swagger_1.ApiOperation)({
        summary: 'Update certificate status (Admin only)',
        description: 'Update the status of a certificate (verify, revoke, etc.)',
    }),
    (0, swagger_1.ApiParam)({ name: 'certificateId', description: 'Certificate ID', example: 'cert_abc123' }),
    (0, swagger_1.ApiBody)({
        description: 'Status update details',
        schema: {
            type: 'object',
            properties: {
                status: {
                    type: 'string',
                    enum: ['ISSUED', 'VERIFIED', 'REVOKED', 'EXPIRED'],
                    example: 'VERIFIED'
                },
                reason: {
                    type: 'string',
                    example: 'Certificate verified by external auditor'
                },
                updatedBy: { type: 'string', example: 'admin-uuid' },
            },
            required: ['status', 'updatedBy'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Certificate status updated successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Certificate status updated successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        certificateNumber: { type: 'string' },
                        status: { type: 'string', example: 'VERIFIED' },
                        lastUpdated: { type: 'string', format: 'date-time' },
                        revokedBy: { type: 'string' },
                        revokedDate: { type: 'string', format: 'date-time' },
                        revocationReason: { type: 'string' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('certificateId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, verify_certificate_dto_1.UpdateCertificateStatusDto]),
    __metadata("design:returntype", Promise)
], CertificatesController.prototype, "updateCertificateStatus", null);
__decorate([
    (0, common_1.Get)('templates'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get certificate templates',
        description: 'Retrieve available certificate templates for different certificate types',
    }),
    (0, swagger_1.ApiQuery)({ name: 'certificateType', required: false, enum: create_certificate_dto_1.CertificateType, description: 'Filter by certificate type' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Certificate templates retrieved successfully',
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
                            certificateType: { type: 'string' },
                            templateName: { type: 'string' },
                            requiredFields: { type: 'array', items: { type: 'string' } },
                            isActive: { type: 'boolean' },
                            createdDate: { type: 'string', format: 'date-time' },
                            lastUpdated: { type: 'string', format: 'date-time' },
                        },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Query)('certificateType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CertificatesController.prototype, "getCertificateTemplates", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get certificate statistics',
        description: 'Retrieve comprehensive certificate statistics and metrics',
    }),
    (0, swagger_1.ApiQuery)({ name: 'recipientId', required: false, type: String, description: 'Filter by recipient ID' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Certificate statistics retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        totalCertificates: { type: 'number', example: 250 },
                        issuedCertificates: { type: 'number', example: 200 },
                        verifiedCertificates: { type: 'number', example: 180 },
                        revokedCertificates: { type: 'number', example: 5 },
                        expiredCertificates: { type: 'number', example: 15 },
                        typeBreakdown: {
                            type: 'object',
                            properties: {
                                RETIREMENT: { type: 'number', example: 120 },
                                CREDIT_ISSUANCE: { type: 'number', example: 80 },
                                EMISSIONS_VERIFICATION: { type: 'number', example: 50 },
                            },
                        },
                        issuanceTrend: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    month: { type: 'string', example: '2024-01' },
                                    count: { type: 'number', example: 25 },
                                },
                            },
                        },
                        totalVerifications: { type: 'number', example: 1250 },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Query)('recipientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CertificatesController.prototype, "getCertificateStats", null);
exports.CertificatesController = CertificatesController = __decorate([
    (0, swagger_1.ApiTags)('Certificates'),
    (0, common_1.Controller)('certificates'),
    __metadata("design:paramtypes", [certificates_service_1.CertificatesService])
], CertificatesController);
//# sourceMappingURL=certificates.controller.js.map