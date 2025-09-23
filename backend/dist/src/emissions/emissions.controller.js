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
exports.EmissionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const emissions_service_1 = require("./emissions.service");
const create_emissions_report_dto_1 = require("./dto/create-emissions-report.dto");
const calculate_emissions_dto_1 = require("./dto/calculate-emissions.dto");
let EmissionsController = class EmissionsController {
    constructor(emissionsService) {
        this.emissionsService = emissionsService;
    }
    async calculateEmissions(calculateEmissionsDto) {
        const result = await this.emissionsService.calculateEmissions(calculateEmissionsDto);
        return {
            success: true,
            data: result,
        };
    }
    async createEmissionsReport(createEmissionsReportDto, files) {
        const result = await this.emissionsService.createEmissionsReport('mock-company-id', createEmissionsReportDto, files);
        return {
            success: true,
            message: 'Emissions report submitted successfully',
            data: result,
        };
    }
    async getEmissionsReports(page, limit, companyId) {
        const result = await this.emissionsService.getEmissionsReports(companyId, undefined, page, limit);
        return {
            success: true,
            data: result,
        };
    }
    async getEmissionsReportById(reportId) {
        const result = await this.emissionsService.getEmissionsReportById(reportId);
        return {
            success: true,
            data: result,
        };
    }
    async updateEmissionsReport(reportId, updateData) {
        const result = await this.emissionsService.updateEmissionsReport(reportId, 'mock-company-id', updateData);
        return {
            success: true,
            message: 'Emissions report updated successfully',
            data: result,
        };
    }
    async verifyEmissionsReport(reportId, body) {
        const result = await this.emissionsService.verifyEmissionsReport(reportId, 'mock-auditor-id', body.status, body.notes);
        return {
            success: true,
            message: `Emissions report ${body.status.toLowerCase()} successfully`,
            data: result,
        };
    }
    async getEmissionFactors(country, activityType) {
        const result = await this.emissionsService.getEmissionFactors();
        return {
            success: true,
            data: result,
        };
    }
    async getEmissionsAnalytics(companyId) {
        const result = await this.emissionsService.getEmissionsAnalytics(companyId);
        return {
            success: true,
            data: result,
        };
    }
};
exports.EmissionsController = EmissionsController;
__decorate([
    (0, common_1.Post)('calculate'),
    (0, swagger_1.ApiOperation)({
        summary: 'Calculate emissions',
        description: 'Calculate emissions for a specific activity using standard emission factors',
    }),
    (0, swagger_1.ApiBody)({
        description: 'Activity details for emission calculation',
        schema: {
            type: 'object',
            properties: {
                activityType: {
                    type: 'string',
                    enum: Object.values(create_emissions_report_dto_1.ActivityType),
                    example: 'ELECTRICITY_CONSUMPTION'
                },
                scope: {
                    type: 'string',
                    enum: ['SCOPE_1', 'SCOPE_2', 'SCOPE_3'],
                    example: 'SCOPE_2'
                },
                quantity: { type: 'number', example: 12500 },
                unit: { type: 'string', example: 'kWh' },
                country: { type: 'string', example: 'US' },
                fuelType: { type: 'string', example: 'Natural Gas' },
                vehicleType: { type: 'string', example: 'Passenger Car' },
                distance: { type: 'number', example: 1000 },
            },
            required: ['activityType', 'scope', 'quantity', 'unit', 'country'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Emissions calculated successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        activityType: { type: 'string' },
                        scope: { type: 'string' },
                        quantity: { type: 'number' },
                        unit: { type: 'string' },
                        emissionFactor: { type: 'number', example: 0.4 },
                        emissionFactorUnit: { type: 'string', example: 'kg CO2e/kWh' },
                        calculatedEmissions: { type: 'number', example: 5000 },
                        source: { type: 'string', example: 'EPA eGRID 2022' },
                        methodology: { type: 'string' },
                        calculationDetails: {
                            type: 'object',
                            properties: {
                                formula: { type: 'string', example: '12500 kWh Ã— 0.4 kg CO2e/kWh' },
                                result: { type: 'string', example: '5000 kg CO2e' },
                            },
                        },
                    },
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.NOT_FOUND,
        description: 'Emission factor not found for the specified parameters',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [calculate_emissions_dto_1.CalculateEmissionsDto]),
    __metadata("design:returntype", Promise)
], EmissionsController.prototype, "calculateEmissions", null);
__decorate([
    (0, common_1.Post)('reports'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('supportingDocuments', 10)),
    (0, swagger_1.ApiOperation)({
        summary: 'Create emissions report',
        description: 'Submit a comprehensive emissions report with activity data and supporting documents',
    }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        description: 'Emissions report data and supporting documents',
        schema: {
            type: 'object',
            properties: {
                reportingPeriodStart: { type: 'string', format: 'date', example: '2024-01-01' },
                reportingPeriodEnd: { type: 'string', format: 'date', example: '2024-12-31' },
                scope1Emissions: { type: 'number', example: 1250.5 },
                scope2Emissions: { type: 'number', example: 2340.8 },
                scope3Emissions: { type: 'number', example: 5670.2 },
                totalEmissions: { type: 'number', example: 9261.5 },
                calculationMethodology: { type: 'string', example: 'GHG Protocol Corporate Standard' },
                activityData: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            activityType: { type: 'string', enum: Object.values(create_emissions_report_dto_1.ActivityType) },
                            scope: { type: 'string', enum: ['SCOPE_1', 'SCOPE_2', 'SCOPE_3'] },
                            quantity: { type: 'number' },
                            unit: { type: 'string' },
                            emissionFactor: { type: 'number' },
                            emissionFactorUnit: { type: 'string' },
                            calculatedEmissions: { type: 'number' },
                            notes: { type: 'string' },
                        },
                    },
                },
                supportingDocuments: {
                    type: 'array',
                    items: { type: 'string', format: 'binary' },
                    description: 'Supporting documents (PDF, Excel, etc.)',
                },
                metadata: { type: 'object' },
            },
            required: [
                'reportingPeriodStart',
                'reportingPeriodEnd',
                'scope1Emissions',
                'scope2Emissions',
                'totalEmissions',
                'calculationMethodology',
                'activityData',
            ],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
        description: 'Emissions report created successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Emissions report submitted successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        companyId: { type: 'string' },
                        reportingPeriodStart: { type: 'string', format: 'date-time' },
                        reportingPeriodEnd: { type: 'string', format: 'date-time' },
                        totalEmissions: { type: 'number' },
                        verificationStatus: { type: 'string', example: 'UNVERIFIED' },
                        submissionDate: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_emissions_report_dto_1.CreateEmissionsReportDto, Array]),
    __metadata("design:returntype", Promise)
], EmissionsController.prototype, "createEmissionsReport", null);
__decorate([
    (0, common_1.Get)('reports'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get emissions reports',
        description: 'Retrieve emissions reports with optional company filtering',
    }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, example: 1 }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, example: 10 }),
    (0, swagger_1.ApiQuery)({ name: 'companyId', required: false, type: String, description: 'Filter by company ID' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Emissions reports retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        reports: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    companyId: { type: 'string' },
                                    reportingPeriodStart: { type: 'string', format: 'date-time' },
                                    reportingPeriodEnd: { type: 'string', format: 'date-time' },
                                    scope1Emissions: { type: 'number' },
                                    scope2Emissions: { type: 'number' },
                                    scope3Emissions: { type: 'number' },
                                    totalEmissions: { type: 'number' },
                                    verificationStatus: { type: 'string' },
                                    submissionDate: { type: 'string', format: 'date-time' },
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
], EmissionsController.prototype, "getEmissionsReports", null);
__decorate([
    (0, common_1.Get)('reports/:reportId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get emissions report details',
        description: 'Retrieve detailed information about a specific emissions report',
    }),
    (0, swagger_1.ApiParam)({ name: 'reportId', description: 'Report ID', example: 'emi_abc123' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Emissions report details retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        companyId: { type: 'string' },
                        reportingPeriodStart: { type: 'string', format: 'date-time' },
                        reportingPeriodEnd: { type: 'string', format: 'date-time' },
                        scope1Emissions: { type: 'number' },
                        scope2Emissions: { type: 'number' },
                        scope3Emissions: { type: 'number' },
                        totalEmissions: { type: 'number' },
                        calculationMethodology: { type: 'string' },
                        activityData: { type: 'array' },
                        supportingDocuments: { type: 'array', items: { type: 'string' } },
                        verificationStatus: { type: 'string' },
                        verifiedBy: { type: 'string' },
                        verificationNotes: { type: 'string' },
                        submissionDate: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('reportId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EmissionsController.prototype, "getEmissionsReportById", null);
__decorate([
    (0, common_1.Put)('reports/:reportId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Update emissions report',
        description: 'Update an existing emissions report (only if not verified)',
    }),
    (0, swagger_1.ApiParam)({ name: 'reportId', description: 'Report ID', example: 'emi_abc123' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                scope1Emissions: { type: 'number' },
                scope2Emissions: { type: 'number' },
                scope3Emissions: { type: 'number' },
                totalEmissions: { type: 'number' },
                calculationMethodology: { type: 'string' },
                activityData: { type: 'array' },
                metadata: { type: 'object' },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Emissions report updated successfully',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.BAD_REQUEST,
        description: 'Cannot update verified report',
    }),
    __param(0, (0, common_1.Param)('reportId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EmissionsController.prototype, "updateEmissionsReport", null);
__decorate([
    (0, common_1.Put)('reports/:reportId/verify'),
    (0, swagger_1.ApiOperation)({
        summary: 'Verify emissions report (Auditor only)',
        description: 'Verify or reject an emissions report with auditor notes',
    }),
    (0, swagger_1.ApiParam)({ name: 'reportId', description: 'Report ID', example: 'emi_abc123' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                status: {
                    type: 'string',
                    enum: ['VERIFIED', 'REJECTED'],
                    example: 'VERIFIED'
                },
                notes: {
                    type: 'string',
                    example: 'All calculations verified and methodology approved'
                },
            },
            required: ['status'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Emissions report verification updated',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Emissions report verified successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        verificationStatus: { type: 'string', example: 'VERIFIED' },
                        verifiedBy: { type: 'string' },
                        verificationNotes: { type: 'string' },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Param)('reportId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EmissionsController.prototype, "verifyEmissionsReport", null);
__decorate([
    (0, common_1.Get)('factors'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get emission factors',
        description: 'Retrieve available emission factors with optional filtering',
    }),
    (0, swagger_1.ApiQuery)({ name: 'country', required: false, type: String, example: 'US' }),
    (0, swagger_1.ApiQuery)({
        name: 'activityType',
        required: false,
        enum: create_emissions_report_dto_1.ActivityType,
        description: 'Filter by activity type'
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Emission factors retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            activityType: { type: 'string' },
                            scope: { type: 'string' },
                            country: { type: 'string' },
                            unit: { type: 'string' },
                            factor: { type: 'number' },
                            factorUnit: { type: 'string' },
                            source: { type: 'string' },
                            year: { type: 'number' },
                        },
                    },
                },
            },
        },
    }),
    __param(0, (0, common_1.Query)('country')),
    __param(1, (0, common_1.Query)('activityType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], EmissionsController.prototype, "getEmissionFactors", null);
__decorate([
    (0, common_1.Get)('analytics'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get emissions analytics',
        description: 'Retrieve comprehensive emissions analytics and trends',
    }),
    (0, swagger_1.ApiQuery)({ name: 'companyId', required: false, type: String, description: 'Filter by company ID' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Emissions analytics retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        totalReports: { type: 'number', example: 25 },
                        totalEmissions: { type: 'number', example: 125000.75 },
                        averageEmissions: { type: 'number', example: 5000.03 },
                        scope1Total: { type: 'number', example: 45000.25 },
                        scope2Total: { type: 'number', example: 55000.50 },
                        scope3Total: { type: 'number', example: 25000.00 },
                        verificationStatus: {
                            type: 'object',
                            properties: {
                                VERIFIED: { type: 'number', example: 15 },
                                PENDING: { type: 'number', example: 5 },
                                UNVERIFIED: { type: 'number', example: 5 },
                            },
                        },
                        emissionsTrend: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    month: { type: 'string', example: '2024-01' },
                                    emissions: { type: 'number', example: 12500.5 },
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
], EmissionsController.prototype, "getEmissionsAnalytics", null);
exports.EmissionsController = EmissionsController = __decorate([
    (0, swagger_1.ApiTags)('Emissions'),
    (0, common_1.Controller)('emissions'),
    __metadata("design:paramtypes", [emissions_service_1.EmissionsService])
], EmissionsController);
//# sourceMappingURL=emissions.controller.js.map