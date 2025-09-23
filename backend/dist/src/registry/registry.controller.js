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
exports.RegistryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const types_1 = require("../types");
const registry_service_1 = require("./registry.service");
const submit_project_dto_1 = require("./dto/submit-project.dto");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
let RegistryController = class RegistryController {
    constructor(registryService) {
        this.registryService = registryService;
    }
    async submitProject(user, submitProjectDto, files) {
        const result = await this.registryService.submitProject(user?.id || 'default-user', submitProjectDto, files);
        return {
            success: true,
            message: 'Project submitted successfully',
            data: result,
        };
    }
    async getProjects(user, page, limit) {
        const result = await this.registryService.getProjects(user?.id || 'default-user', page, limit);
        return {
            success: true,
            data: result,
        };
    }
    async getAllProjects(page, limit, validationStatus, projectType, registryType) {
        const result = await this.registryService.getAllProjects(page, limit, {
            validationStatus,
            projectType,
            registryType,
        });
        return {
            success: true,
            data: result,
        };
    }
    async getProjectById(id) {
        const result = await this.registryService.getProjectById(id);
        return {
            success: true,
            data: result,
        };
    }
    async getRegistryStats() {
        const stats = await this.registryService.getProjectStats();
        return {
            success: true,
            data: stats,
        };
    }
    async validateProject(id, body) {
        const result = await this.registryService.validateProject(id, body.status, body.notes);
        return {
            success: true,
            message: 'Project validation updated',
            data: result,
        };
    }
};
exports.RegistryController = RegistryController;
__decorate([
    (0, common_1.Post)('submit-project'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('documents', 10)),
    (0, swagger_1.ApiOperation)({
        summary: 'Submit registry project',
        description: 'Submit a new project with registry documents for validation. Supports up to 10 document files.',
    }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        description: 'Project details and supporting documents',
        schema: {
            type: 'object',
            properties: {
                projectName: { type: 'string', example: 'Solar Farm Maharashtra' },
                projectType: { type: 'string', enum: Object.values(types_1.ProjectType) },
                registryType: { type: 'string', enum: Object.values(types_1.RegistryType) },
                registryProjectId: { type: 'string', example: 'VCS-001-2024' },
                totalCreditsIssued: { type: 'number', example: 150000 },
                vintageYear: { type: 'number', example: 2024 },
                issuanceDate: { type: 'string', example: '2024-01-15' },
                methodology: { type: 'string' },
                projectDescription: { type: 'string' },
                location: {
                    type: 'object',
                    properties: {
                        country: { type: 'string', example: 'India' },
                        state: { type: 'string', example: 'Maharashtra' },
                        coordinates: {
                            type: 'object',
                            properties: {
                                lat: { type: 'number', example: 19.0760 },
                                lng: { type: 'number', example: 72.8777 },
                            },
                        },
                    },
                },
                documentNames: {
                    type: 'array',
                    items: { type: 'string' },
                    example: ['VCS Certificate.pdf', 'Project Design Document.pdf'],
                },
                documents: {
                    type: 'array',
                    items: {
                        type: 'string',
                        format: 'binary',
                    },
                    description: 'Supporting documents (PDF, DOC, DOCX, JPG, PNG)',
                },
            },
            required: [
                'projectName',
                'projectType',
                'registryType',
                'registryProjectId',
                'totalCreditsIssued',
                'vintageYear',
                'issuanceDate',
                'location',
                'documentNames',
            ],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
        description: 'Project submitted successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Project submitted successfully' },
                data: {
                    type: 'object',
                    properties: {
                        project: {
                            type: 'object',
                            properties: {
                                id: { type: 'string' },
                                projectName: { type: 'string' },
                                projectType: { type: 'string' },
                                registryType: { type: 'string' },
                                registryProjectId: { type: 'string' },
                                totalCreditsIssued: { type: 'number' },
                                validationStatus: { type: 'string', example: 'PENDING' },
                                createdAt: { type: 'string', format: 'date-time' },
                            },
                        },
                        documents: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    documentName: { type: 'string' },
                                    documentHash: { type: 'string', description: 'IPFS hash' },
                                    validationStatus: { type: 'string', example: 'PENDING' },
                                },
                            },
                        },
                    },
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.BAD_REQUEST,
        description: 'Project already exists or invalid data',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: false },
                error: {
                    type: 'object',
                    properties: {
                        code: { type: 'string', example: 'PROJECT_EXISTS' },
                        message: { type: 'string', example: 'Project with this registry ID already exists' },
                    },
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.FORBIDDEN,
        description: 'Insufficient permissions - Only project developers can submit projects',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, submit_project_dto_1.SubmitProjectDto, Array]),
    __metadata("design:returntype", Promise)
], RegistryController.prototype, "submitProject", null);
__decorate([
    (0, common_1.Get)('projects'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get user projects',
        description: 'Retrieve projects submitted by the current user with pagination',
    }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, example: 1, description: 'Page number' }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, example: 10, description: 'Items per page' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Projects retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        projects: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    projectName: { type: 'string' },
                                    projectType: { type: 'string' },
                                    registryType: { type: 'string' },
                                    registryProjectId: { type: 'string' },
                                    totalCreditsIssued: { type: 'number' },
                                    creditsAvailableForTokenization: { type: 'number' },
                                    validationStatus: { type: 'string' },
                                    validationNotes: { type: 'string', nullable: true },
                                    createdAt: { type: 'string', format: 'date-time' },
                                    registryDocuments: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            properties: {
                                                id: { type: 'string' },
                                                documentName: { type: 'string' },
                                                validationStatus: { type: 'string' },
                                            },
                                        },
                                    },
                                    tokenizedCredits: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            properties: {
                                                id: { type: 'string' },
                                                tokenQuantity: { type: 'number' },
                                                status: { type: 'string' },
                                            },
                                        },
                                    },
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
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(10), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Number]),
    __metadata("design:returntype", Promise)
], RegistryController.prototype, "getProjects", null);
__decorate([
    (0, common_1.Get)('all-projects'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get all projects',
        description: 'Retrieve all projects with filtering options (Admin/Verification Officer only)',
    }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number, example: 1 }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number, example: 10 }),
    (0, swagger_1.ApiQuery)({ name: 'validationStatus', required: false, enum: types_1.ValidationStatus, description: 'Filter by validation status' }),
    (0, swagger_1.ApiQuery)({ name: 'projectType', required: false, enum: types_1.ProjectType, description: 'Filter by project type' }),
    (0, swagger_1.ApiQuery)({ name: 'registryType', required: false, enum: types_1.RegistryType, description: 'Filter by registry type' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'All projects retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        projects: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    projectName: { type: 'string' },
                                    projectType: { type: 'string' },
                                    registryType: { type: 'string' },
                                    validationStatus: { type: 'string' },
                                    developer: {
                                        type: 'object',
                                        properties: {
                                            id: { type: 'string' },
                                            email: { type: 'string' },
                                            companyDetails: { type: 'object' },
                                        },
                                    },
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
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.FORBIDDEN,
        description: 'Insufficient permissions',
    }),
    __param(0, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(10), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('validationStatus')),
    __param(3, (0, common_1.Query)('projectType')),
    __param(4, (0, common_1.Query)('registryType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, String, String]),
    __metadata("design:returntype", Promise)
], RegistryController.prototype, "getAllProjects", null);
__decorate([
    (0, common_1.Get)('projects/:id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get project details',
        description: 'Retrieve detailed information about a specific project',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Project ID', example: 'uuid' }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Project details retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        projectName: { type: 'string' },
                        projectType: { type: 'string' },
                        registryType: { type: 'string' },
                        registryProjectId: { type: 'string' },
                        totalCreditsIssued: { type: 'number' },
                        creditsAvailableForTokenization: { type: 'number' },
                        vintageYear: { type: 'number' },
                        issuanceDate: { type: 'string', format: 'date-time' },
                        methodology: { type: 'string', nullable: true },
                        projectDescription: { type: 'string', nullable: true },
                        location: { type: 'object' },
                        validationStatus: { type: 'string' },
                        validationNotes: { type: 'string', nullable: true },
                        developer: {
                            type: 'object',
                            properties: {
                                id: { type: 'string' },
                                email: { type: 'string' },
                                companyDetails: { type: 'object' },
                            },
                        },
                        registryDocuments: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    documentType: { type: 'string' },
                                    documentName: { type: 'string' },
                                    documentHash: { type: 'string' },
                                    validationStatus: { type: 'string' },
                                    uploadDate: { type: 'string', format: 'date-time' },
                                },
                            },
                        },
                        tokenizedCredits: { type: 'array' },
                        lifecycleEvents: { type: 'array' },
                    },
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.NOT_FOUND,
        description: 'Project not found',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RegistryController.prototype, "getProjectById", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get registry statistics',
        description: 'Retrieve comprehensive registry statistics (Admin/Verification Officer only)',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Registry statistics retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        totalProjects: { type: 'number', example: 250 },
                        pendingValidation: { type: 'number', example: 15 },
                        validatedProjects: { type: 'number', example: 220 },
                        rejectedProjects: { type: 'number', example: 15 },
                        projectsByType: {
                            type: 'object',
                            properties: {
                                SOLAR: { type: 'number', example: 120 },
                                WIND: { type: 'number', example: 80 },
                                FOREST: { type: 'number', example: 30 },
                                MANGROVE: { type: 'number', example: 20 },
                            },
                        },
                        projectsByRegistry: {
                            type: 'object',
                            properties: {
                                VERRA: { type: 'number', example: 180 },
                                GOLD_STANDARD: { type: 'number', example: 50 },
                                GOVERNMENT: { type: 'number', example: 20 },
                            },
                        },
                        totalCreditsIssued: { type: 'number', example: 25000000 },
                    },
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.FORBIDDEN,
        description: 'Insufficient permissions',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], RegistryController.prototype, "getRegistryStats", null);
__decorate([
    (0, common_1.Put)('projects/:id/validate'),
    (0, swagger_1.ApiOperation)({
        summary: 'Validate project',
        description: 'Validate, reject, or request changes for a submitted project',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Project ID', example: 'uuid' }),
    (0, swagger_1.ApiBody)({
        description: 'Validation decision and notes',
        schema: {
            type: 'object',
            properties: {
                status: {
                    type: 'string',
                    enum: Object.values(types_1.ValidationStatus),
                    example: 'VALIDATED',
                    description: 'Validation status decision',
                },
                notes: {
                    type: 'string',
                    example: 'All documents verified. Project meets registry standards.',
                    description: 'Optional validation notes',
                },
            },
            required: ['status'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Project validation updated successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                message: { type: 'string', example: 'Project validation updated' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        validationStatus: { type: 'string', example: 'VALIDATED' },
                        validationNotes: { type: 'string', example: 'All documents verified.' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.NOT_FOUND,
        description: 'Project not found',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.FORBIDDEN,
        description: 'Insufficient permissions',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RegistryController.prototype, "validateProject", null);
exports.RegistryController = RegistryController = __decorate([
    (0, swagger_1.ApiTags)('Registry'),
    (0, common_1.Controller)('registry'),
    __metadata("design:paramtypes", [registry_service_1.RegistryService])
], RegistryController);
//# sourceMappingURL=registry.controller.js.map