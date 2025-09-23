import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { CreateEmissionsReportDto } from './dto/create-emissions-report.dto';
import { StorageService } from '../storage/storage.service';
import { PrismaService } from '../prisma/prisma.service';

export interface EmissionsReport {
  id: string;
  projectId: string;
  reportingPeriod: string;
  totalEmissions: number;
  baselineEmissions: number;
  projectEmissions: number;
  emissionReductions: number;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  verifiedBy?: string;
  verificationDate?: Date;
  reportData: any;
  supportingDocuments: string[];
  createdDate: Date;
  lastUpdated: Date;
}

export interface EmissionFactor {
  id: string;
  factorName: string;
  factorValue: number;
  factorUnit: string;
  source: string;
  year: number;
}

@Injectable()
export class EmissionsService {
  private readonly logger = new Logger(EmissionsService.name);

  constructor(private storageService: StorageService, private prisma: PrismaService) {
    this.initializeEmissionFactors();
  }

  private async initializeEmissionFactors() {
    try {
      // Check if emission factors already exist
      const existingFactors = await (this.prisma as any).emissionFactor.count();
      
      if (existingFactors === 0) {
    // Initialize with sample emission factors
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

        await (this.prisma as any).emissionFactor.createMany({
          data: factors,
        });

        this.logger.log('Emission factors initialized in database');
      }
    } catch (error) {
      this.logger.error('Error initializing emission factors:', error);
    }
  }

  async createEmissionsReport(
    projectId: string,
    createReportDto: CreateEmissionsReportDto,
    supportingFiles?: Express.Multer.File[],
  ): Promise<EmissionsReport> {
    try {
      // Upload supporting documents
      const documentHashes: string[] = [];
      if (supportingFiles) {
        for (const file of supportingFiles) {
          const uploadResult = await this.storageService.uploadFile(file);
          documentHashes.push(uploadResult.hash);
        }
      }

      const report = await (this.prisma as any).emissionsReport.create({
        data: {
          projectId,
          reportingPeriod: `${createReportDto.reportingPeriodStart} to ${createReportDto.reportingPeriodEnd}`,
          totalEmissions: createReportDto.totalEmissions,
          baselineEmissions: 0, // Not in DTO, using default
          projectEmissions: createReportDto.totalEmissions,
          emissionReductions: 0, // Not in DTO, using default
          verificationStatus: 'PENDING',
          reportData: JSON.stringify(createReportDto.activityData),
          reporterId: projectId, // Using projectId as reporterId for now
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
    } catch (error) {
      this.logger.error('Error creating emissions report:', error);
      throw error;
    }
  }

  async getEmissionsReports(
    projectId?: string,
    status?: string,
    page = 1,
    limit = 10,
  ) {
    try {
      const where: any = {};

      if (projectId) {
        where.projectId = projectId;
      }

      if (status) {
        where.verificationStatus = status;
      }

      const [reports, totalCount] = await Promise.all([
        (this.prisma as any).emissionsReport.findMany({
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
        (this.prisma as any).emissionsReport.count({ where })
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
    } catch (error) {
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

  async getEmissionsReportById(reportId: string): Promise<EmissionsReport> {
    try {
      const report = await (this.prisma as any).emissionsReport.findUnique({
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
      throw new NotFoundException('Emissions report not found');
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
    } catch (error) {
      this.logger.error('Error fetching emissions report:', error);
      throw error;
    }
  }

  async verifyEmissionsReport(
    reportId: string,
    verifierId: string,
    decision: 'VERIFIED' | 'REJECTED',
    notes?: string,
  ): Promise<EmissionsReport> {
    try {
      const report = await (this.prisma as any).emissionsReport.findUnique({
        where: { id: reportId }
      });

    if (!report) {
      throw new NotFoundException('Emissions report not found');
    }

      if (report.verificationStatus !== 'PENDING') {
        throw new BadRequestException('Report is not in pending status');
      }

      await (this.prisma as any).emissionsReport.update({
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
    } catch (error) {
      this.logger.error('Error verifying emissions report:', error);
      throw error;
    }
  }

  async calculateEmissions(calculationData: any): Promise<any> {
    try {
      const { activity, factorId, quantity, unit } = calculationData;

      const factor = await (this.prisma as any).emissionFactor.findUnique({
        where: { id: factorId },
      });
      
      if (!factor) {
        throw new BadRequestException('Emission factor not found');
      }

      // Convert quantity to the factor's unit if needed
      let convertedQuantity = quantity;
      if (unit !== factor.factorUnit) {
        // Add unit conversion logic here if needed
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
    } catch (error) {
      this.logger.error('Error calculating emissions:', error);
      throw error;
    }
  }

  async getEmissionFactors(): Promise<EmissionFactor[]> {
    try {
      const factors = await (this.prisma as any).emissionFactor.findMany({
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
    } catch (error) {
      this.logger.error('Error fetching emission factors:', error);
      return [];
    }
  }

  async getEmissionsAnalytics(projectId?: string) {
    try {
      const where: any = {};
      if (projectId) {
        where.projectId = projectId;
      }

      const reports = await (this.prisma as any).emissionsReport.findMany({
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
    } catch (error) {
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
      const [
        totalReports,
        pendingReports,
        verifiedReports,
        rejectedReports,
      ] = await Promise.all([
        (this.prisma as any).emissionsReport.count(),
        (this.prisma as any).emissionsReport.count({ where: { verificationStatus: 'PENDING' } }),
        (this.prisma as any).emissionsReport.count({ where: { verificationStatus: 'VERIFIED' } }),
        (this.prisma as any).emissionsReport.count({ where: { verificationStatus: 'REJECTED' } }),
      ]);

    return {
        totalReports,
        pendingReports,
        verifiedReports,
        rejectedReports,
      };
    } catch (error) {
      this.logger.error('Error fetching emissions stats:', error);
      return {
        totalReports: 0,
        pendingReports: 0,
        verifiedReports: 0,
        rejectedReports: 0,
      };
    }
  }

  async updateEmissionsReport(
    reportId: string,
    companyId: string,
    updateData: any,
  ): Promise<EmissionsReport> {
    try {
      const report = await (this.prisma as any).emissionsReport.update({
        where: { id: reportId },
        data: {
          ...updateData,
          updatedAt: new Date(),
        }
      });

      return this.getEmissionsReportById(reportId);
    } catch (error) {
      this.logger.error('Error updating emissions report:', error);
      throw new BadRequestException('Failed to update emissions report');
    }
  }
}