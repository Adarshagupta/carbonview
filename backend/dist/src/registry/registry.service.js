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
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegistryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let RegistryService = class RegistryService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async submitProject(userId, submitProjectDto, files) {
        const project = {
            id: 'mock-project-id',
            developerId: userId,
            projectName: submitProjectDto.projectName,
            projectType: submitProjectDto.projectType,
            registryType: submitProjectDto.registryType,
            registryProjectId: submitProjectDto.registryProjectId,
            totalCreditsIssued: submitProjectDto.totalCreditsIssued,
            creditsAvailableForTokenization: submitProjectDto.totalCreditsIssued,
            vintageYear: submitProjectDto.vintageYear,
            validationStatus: 'PENDING',
            createdAt: new Date(),
        };
        const documents = files.map((file, index) => ({
            id: `mock-doc-${index}`,
            projectId: project.id,
            documentType: 'ISSUANCE_CERTIFICATE',
            documentName: file.originalname,
            documentHash: `mock-hash-${index}`,
            validationStatus: 'PENDING',
        }));
        return {
            project,
            documents,
            message: 'Registry service ready - database integration pending',
        };
    }
    async getProjects(userId, page = 1, limit = 10) {
        try {
            const [projects, totalCount] = await Promise.all([
                this.prisma.registryProject.findMany({
                    where: {
                        projectDeveloperId: userId
                    },
                    include: {
                        projectDeveloper: {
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
                this.prisma.registryProject.count({
                    where: {
                        projectDeveloperId: userId
                    }
                })
            ]);
            return {
                projects: projects.map(project => ({
                    id: project.id,
                    projectId: project.projectId,
                    projectName: project.projectName,
                    projectType: project.projectType,
                    description: project.description,
                    location: project.location,
                    standard: project.standard,
                    methodology: project.methodology,
                    totalCredits: project.totalCredits,
                    issuedCredits: project.issuedCredits,
                    retiredCredits: project.retiredCredits,
                    availableCredits: project.availableCredits,
                    status: project.status,
                    verificationBody: project.verificationBody,
                    verificationDate: project.verificationDate,
                    expiryDate: project.expiryDate,
                    projectDeveloper: project.projectDeveloper,
                    createdAt: project.createdAt,
                    updatedAt: project.updatedAt,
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
            console.error('Error fetching projects:', error);
            return {
                projects: [],
                pagination: {
                    currentPage: page,
                    totalPages: 0,
                    totalItems: 0,
                    itemsPerPage: limit,
                },
            };
        }
    }
    async validateProject(projectId, status, notes) {
        return {
            id: projectId,
            validationStatus: status,
            validationNotes: notes,
            updatedAt: new Date(),
            message: 'Registry service ready - database integration pending',
        };
    }
    async getAllProjects(page = 1, limit = 10, filters) {
        return {
            projects: [],
            pagination: {
                currentPage: page,
                totalPages: 0,
                totalItems: 0,
                itemsPerPage: limit,
            },
            message: 'Registry service ready - database integration pending',
        };
    }
    async getProjectById(projectId) {
        return {
            id: projectId,
            projectName: 'Mock Project',
            projectType: 'SOLAR',
            registryType: 'VERRA',
            validationStatus: 'PENDING',
            message: 'Registry service ready - database integration pending',
        };
    }
    async getProjectStats() {
        return {
            totalProjects: 0,
            pendingValidation: 0,
            validatedProjects: 0,
            rejectedProjects: 0,
            projectsByType: {},
            projectsByRegistry: {},
            totalCreditsIssued: 0,
            message: 'Registry service ready - database integration pending',
        };
    }
};
exports.RegistryService = RegistryService;
exports.RegistryService = RegistryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], RegistryService);
//# sourceMappingURL=registry.service.js.map