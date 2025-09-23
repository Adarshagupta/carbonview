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
var EmissionsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmissionsService = void 0;
const common_1 = require("@nestjs/common");
const storage_service_1 = require("../storage/storage.service");
const prisma_service_1 = require("../prisma/prisma.service");
let EmissionsService = EmissionsService_1 = class EmissionsService {
    constructor(storageService, prisma) {
        this.storageService = storageService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(EmissionsService_1.name);
        this.initializeEmissionFactors();
    }
    async initializeEmissionFactors() {
        try {
            const existingFactors = await this.prisma.emissionFactor.count();
            if (existingFactors === 0) {
                const factors = [
                    {
                        factorName: 'Grid Electricity (India)',
                        factorValue: 0.82,
                        factorUnit: 'kg CO2/kWh',
                        source: 'Central Electricity Authority',
                        year: 2024,
                        country: 'India',
                        category: 'Electricity',
                    },
                    {
                        factorName: 'Grid Electricity (Global Average)',
                        factorValue: 0.475,
                        factorUnit: 'kg CO2/kWh',
                        source: 'IEA',
                        year: 2024,
                        country: 'Global',
                        category: 'Electricity',
                    },
                    {
                        factorName: 'Natural Gas',
                        factorValue: 0.202,
                        factorUnit: 'kg CO2/kWh',
                        source: 'EPA',
                        year: 2024,
                        country: 'USA',
                        category: 'Fuel',
                    },
                    {
                        factorName: 'Diesel',
                        factorValue: 2.68,
                        factorUnit: 'kg CO2/liter',
                        source: 'EPA',
                        year: 2024,
                        country: 'USA',
                        category: 'Transportation',
                    },
                    {
                        factorName: 'Petrol',
                        factorValue: 2.31,
                        factorUnit: 'kg CO2/liter',
                        source: 'EPA',
                        year: 2024,
                        country: 'USA',
                        category: 'Transportation',
                    },
                ];
                await this.prisma.emissionFactor.createMany({
                    data: factors,
                });
                this.logger.log('Emission factors initialized in database');
            }
        }
        catch (error) {
            this.logger.error('Error initializing emission factors:', error);
        }
    }
    async createEmissionsReport(projectId, createReportDto, supportingFiles) {
        try {
            const documentHashes = [];
            if (supportingFiles) {
                for (const file of supportingFiles) {
                    const uploadResult = await this.storageService.uploadFile(file);
                    documentHashes.push(uploadResult.hash);
                }
            }
            const report = await this.prisma.emissionsReport.create({
                data: {
                    projectId,
                    reportingPeriod: `${createReportDto.reportingPeriodStart} to ${createReportDto.reportingPeriodEnd}`,
                    totalEmissions: createReportDto.totalEmissions,
                    baselineEmissions: 0,
                    projectEmissions: createReportDto.totalEmissions,
                    emissionReductions: 0,
                    verificationStatus: 'PENDING',
                    reportData: JSON.stringify(createReportDto.activityData),
                    reporterId: projectId,
                }
            });
            this.logger.log(`Emissions report created: ${report.id}`);
            return {
                id: report.id,
                projectId: report.projectId,
                reportingPeriod: report.reportingPeriod,
                totalEmissions: report.totalEmissions,
                baselineEmissions: report.baselineEmissions,
                projectEmissions: report.projectEmissions,
                emissionReductions: report.emissionReductions,
                verificationStatus: report.verificationStatus,
                verifiedBy: report.verifiedBy,
                verificationDate: report.verificationDate,
                reportData: JSON.parse(report.reportData),
                supportingDocuments: documentHashes,
                createdDate: report.createdAt,
                lastUpdated: report.updatedAt,
            };
        }
        catch (error) {
            this.logger.error('Error creating emissions report:', error);
            throw error;
        }
    }
    async getEmissionsReports(projectId, status, page = 1, limit = 10) {
        try {
            const where = {};
            if (projectId) {
                where.projectId = projectId;
            }
            if (status) {
                where.verificationStatus = status;
            }
            const [reports, totalCount] = await Promise.all([
                this.prisma.emissionsReport.findMany({
                    where,
                    include: {
                        project: {
                            select: {
                                id: true,
                                projectName: true,
                                projectType: true
                            }
                        },
                        reporter: {
                            select: {
                                id: true,
                                email: true,
                                role: true
                            }
                        },
                        verifiedByUser: {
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
                this.prisma.emissionsReport.count({ where })
            ]);
            return {
                reports: reports.map(report => ({
                    id: report.id,
                    projectId: report.projectId,
                    reportingPeriod: report.reportingPeriod,
                    totalEmissions: report.totalEmissions,
                    baselineEmissions: report.baselineEmissions,
                    projectEmissions: report.projectEmissions,
                    emissionReductions: report.emissionReductions,
                    verificationStatus: report.verificationStatus,
                    verifiedBy: report.verifiedBy,
                    verificationDate: report.verificationDate,
                    reportData: JSON.parse(report.reportData),
                    supportingDocuments: [],
                    createdDate: report.createdAt,
                    lastUpdated: report.updatedAt,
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
            this.logger.error('Error fetching emissions reports:', error);
            return {
                reports: [],
                pagination: {
                    currentPage: page,
                    totalPages: 0,
                    totalItems: 0,
                    itemsPerPage: limit,
                },
            };
        }
    }
    async getEmissionsReportById(reportId) {
        try {
            const report = await this.prisma.emissionsReport.findUnique({
                where: { id: reportId },
                include: {
                    project: {
                        select: {
                            id: true,
                            projectName: true,
                            projectType: true
                        }
                    },
                    reporter: {
                        select: {
                            id: true,
                            email: true,
                            role: true
                        }
                    },
                    verifiedByUser: {
                        select: {
                            id: true,
                            email: true,
                            role: true
                        }
                    }
                }
            });
            if (!report) {
                throw new common_1.NotFoundException('Emissions report not found');
            }
            return {
                id: report.id,
                projectId: report.projectId,
                reportingPeriod: report.reportingPeriod,
                totalEmissions: report.totalEmissions,
                baselineEmissions: report.baselineEmissions,
                projectEmissions: report.projectEmissions,
                emissionReductions: report.emissionReductions,
                verificationStatus: report.verificationStatus,
                verifiedBy: report.verifiedBy,
                verificationDate: report.verificationDate,
                reportData: JSON.parse(report.reportData),
                supportingDocuments: [],
                createdDate: report.createdAt,
                lastUpdated: report.updatedAt,
            };
        }
        catch (error) {
            this.logger.error('Error fetching emissions report:', error);
            throw error;
        }
    }
    async verifyEmissionsReport(reportId, verifierId, decision, notes) {
        try {
            const report = await this.prisma.emissionsReport.findUnique({
                where: { id: reportId }
            });
            if (!report) {
                throw new common_1.NotFoundException('Emissions report not found');
            }
            if (report.verificationStatus !== 'PENDING') {
                throw new common_1.BadRequestException('Report is not in pending status');
            }
            await this.prisma.emissionsReport.update({
                where: { id: reportId },
                data: {
                    verificationStatus: decision,
                    verifiedBy: verifierId,
                    verificationDate: new Date(),
                }
            });
            this.logger.log(`Emissions report ${decision.toLowerCase()}: ${reportId}`);
            return {
                id: report.id,
                projectId: report.projectId,
                reportingPeriod: report.reportingPeriod,
                totalEmissions: report.totalEmissions,
                baselineEmissions: report.baselineEmissions,
                projectEmissions: report.projectEmissions,
                emissionReductions: report.emissionReductions,
                verificationStatus: decision,
                verifiedBy: verifierId,
                verificationDate: new Date(),
                reportData: JSON.parse(report.reportData),
                supportingDocuments: [],
                createdDate: report.createdAt,
                lastUpdated: new Date(),
            };
        }
        catch (error) {
            this.logger.error('Error verifying emissions report:', error);
            throw error;
        }
    }
    async calculateEmissions(calculationData) {
        try {
            const { activity, factorId, quantity, unit } = calculationData;
            const factor = await this.prisma.emissionFactor.findUnique({
                where: { id: factorId },
            });
            if (!factor) {
                throw new common_1.BadRequestException('Emission factor not found');
            }
            let convertedQuantity = quantity;
            if (unit !== factor.factorUnit) {
                this.logger.warn(`Unit conversion not implemented: ${unit} to ${factor.factorUnit}`);
            }
            const totalEmissions = convertedQuantity * factor.factorValue;
            return {
                activity,
                factor: factor.factorName,
                factorValue: factor.factorValue,
                factorUnit: factor.factorUnit,
                quantity: convertedQuantity,
                totalEmissions,
                unit: 'kg CO2',
                calculationDate: new Date(),
            };
        }
        catch (error) {
            this.logger.error('Error calculating emissions:', error);
            throw error;
        }
    }
    async getEmissionFactors() {
        try {
            const factors = await this.prisma.emissionFactor.findMany({
                orderBy: { factorName: 'asc' },
            });
            return factors.map(factor => ({
                id: factor.id,
                factorName: factor.factorName,
                factorValue: factor.factorValue,
                factorUnit: factor.factorUnit,
                source: factor.source,
                year: factor.year,
            }));
        }
        catch (error) {
            this.logger.error('Error fetching emission factors:', error);
            return [];
        }
    }
    async getEmissionsAnalytics(projectId) {
        try {
            const where = {};
            if (projectId) {
                where.projectId = projectId;
            }
            const reports = await this.prisma.emissionsReport.findMany({
                where,
                select: {
                    totalEmissions: true,
                    emissionReductions: true,
                    reportingPeriod: true,
                    verificationStatus: true,
                    createdAt: true,
                },
                orderBy: { createdAt: 'desc' },
            });
            const totalEmissions = reports.reduce((sum, report) => sum + report.totalEmissions, 0);
            const totalReductions = reports.reduce((sum, report) => sum + report.emissionReductions, 0);
            const verifiedReports = reports.filter(report => report.verificationStatus === 'VERIFIED').length;
            return {
                totalEmissions,
                totalReductions,
                netEmissions: totalEmissions - totalReductions,
                totalReports: reports.length,
                verifiedReports,
                averageEmissions: reports.length > 0 ? totalEmissions / reports.length : 0,
                averageReductions: reports.length > 0 ? totalReductions / reports.length : 0,
                reportsByPeriod: reports.reduce((acc, report) => {
                    const period = report.reportingPeriod;
                    if (!acc[period]) {
                        acc[period] = { emissions: 0, reductions: 0, count: 0 };
                    }
                    acc[period].emissions += report.totalEmissions;
                    acc[period].reductions += report.emissionReductions;
                    acc[period].count += 1;
                    return acc;
                }, {}),
            };
        }
        catch (error) {
            this.logger.error('Error fetching emissions analytics:', error);
            return {
                totalEmissions: 0,
                totalReductions: 0,
                netEmissions: 0,
                totalReports: 0,
                verifiedReports: 0,
                averageEmissions: 0,
                averageReductions: 0,
                reportsByPeriod: {},
            };
        }
    }
    async getEmissionsStats() {
        try {
            const [totalReports, pendingReports, verifiedReports, rejectedReports,] = await Promise.all([
                this.prisma.emissionsReport.count(),
                this.prisma.emissionsReport.count({ where: { verificationStatus: 'PENDING' } }),
                this.prisma.emissionsReport.count({ where: { verificationStatus: 'VERIFIED' } }),
                this.prisma.emissionsReport.count({ where: { verificationStatus: 'REJECTED' } }),
            ]);
            return {
                totalReports,
                pendingReports,
                verifiedReports,
                rejectedReports,
            };
        }
        catch (error) {
            this.logger.error('Error fetching emissions stats:', error);
            return {
                totalReports: 0,
                pendingReports: 0,
                verifiedReports: 0,
                rejectedReports: 0,
            };
        }
    }
    async updateEmissionsReport(reportId, companyId, updateData) {
        try {
            const report = await this.prisma.emissionsReport.update({
                where: { id: reportId },
                data: {
                    ...updateData,
                    updatedAt: new Date(),
                }
            });
            return this.getEmissionsReportById(reportId);
        }
        catch (error) {
            this.logger.error('Error updating emissions report:', error);
            throw new common_1.BadRequestException('Failed to update emissions report');
        }
    }
};
exports.EmissionsService = EmissionsService;
exports.EmissionsService = EmissionsService = EmissionsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [storage_service_1.StorageService, prisma_service_1.PrismaService])
], EmissionsService);
//# sourceMappingURL=emissions.service.js.map