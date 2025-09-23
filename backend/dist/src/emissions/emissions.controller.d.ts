import { EmissionsService } from './emissions.service';
import { CreateEmissionsReportDto, ActivityType } from './dto/create-emissions-report.dto';
import { CalculateEmissionsDto } from './dto/calculate-emissions.dto';
export declare class EmissionsController {
    private emissionsService;
    constructor(emissionsService: EmissionsService);
    calculateEmissions(calculateEmissionsDto: CalculateEmissionsDto): Promise<{
        success: boolean;
        data: any;
    }>;
    createEmissionsReport(createEmissionsReportDto: CreateEmissionsReportDto, files?: Express.Multer.File[]): Promise<{
        success: boolean;
        message: string;
        data: import("./emissions.service").EmissionsReport;
    }>;
    getEmissionsReports(page: number, limit: number, companyId?: string): Promise<{
        success: boolean;
        data: {
            reports: any;
            pagination: {
                currentPage: number;
                totalPages: number;
                totalItems: any;
                itemsPerPage: number;
            };
        };
    }>;
    getEmissionsReportById(reportId: string): Promise<{
        success: boolean;
        data: import("./emissions.service").EmissionsReport;
    }>;
    updateEmissionsReport(reportId: string, updateData: any): Promise<{
        success: boolean;
        message: string;
        data: import("./emissions.service").EmissionsReport;
    }>;
    verifyEmissionsReport(reportId: string, body: {
        status: 'VERIFIED' | 'REJECTED';
        notes?: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./emissions.service").EmissionsReport;
    }>;
    getEmissionFactors(country?: string, activityType?: ActivityType): Promise<{
        success: boolean;
        data: import("./emissions.service").EmissionFactor[];
    }>;
    getEmissionsAnalytics(companyId?: string): Promise<{
        success: boolean;
        data: {
            totalEmissions: any;
            totalReductions: any;
            netEmissions: number;
            totalReports: any;
            verifiedReports: any;
            averageEmissions: number;
            averageReductions: number;
            reportsByPeriod: any;
        };
    }>;
}
