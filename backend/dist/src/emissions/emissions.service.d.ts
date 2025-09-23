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
export declare class EmissionsService {
    private storageService;
    private prisma;
    private readonly logger;
    constructor(storageService: StorageService, prisma: PrismaService);
    private initializeEmissionFactors;
    createEmissionsReport(projectId: string, createReportDto: CreateEmissionsReportDto, supportingFiles?: Express.Multer.File[]): Promise<EmissionsReport>;
    getEmissionsReports(projectId?: string, status?: string, page?: number, limit?: number): Promise<{
        reports: any;
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: any;
            itemsPerPage: number;
        };
    }>;
    getEmissionsReportById(reportId: string): Promise<EmissionsReport>;
    verifyEmissionsReport(reportId: string, verifierId: string, decision: 'VERIFIED' | 'REJECTED', notes?: string): Promise<EmissionsReport>;
    calculateEmissions(calculationData: any): Promise<any>;
    getEmissionFactors(): Promise<EmissionFactor[]>;
    getEmissionsAnalytics(projectId?: string): Promise<{
        totalEmissions: any;
        totalReductions: any;
        netEmissions: number;
        totalReports: any;
        verifiedReports: any;
        averageEmissions: number;
        averageReductions: number;
        reportsByPeriod: any;
    }>;
    getEmissionsStats(): Promise<{
        totalReports: any;
        pendingReports: any;
        verifiedReports: any;
        rejectedReports: any;
    }>;
    updateEmissionsReport(reportId: string, companyId: string, updateData: any): Promise<EmissionsReport>;
}
