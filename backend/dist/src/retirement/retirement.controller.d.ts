import { RetirementService } from './retirement.service';
import { RequestRetirementDto } from './dto/request-retirement.dto';
export declare class RetirementController {
    private retirementService;
    constructor(retirementService: RetirementService);
    requestRetirement(requestRetirementDto: RequestRetirementDto, files?: Express.Multer.File[]): Promise<{
        success: boolean;
        message: string;
        data: import("./retirement.service").RetirementRequest;
    }>;
    getRetirementRequests(page: number, limit: number, companyId?: string): Promise<{
        success: boolean;
        data: {
            requests: any;
            pagination: {
                currentPage: number;
                totalPages: number;
                totalItems: any;
                itemsPerPage: number;
            };
        };
    }>;
    getRetirementRequestById(requestId: string): Promise<{
        success: boolean;
        data: import("./retirement.service").RetirementRequest;
    }>;
    assignAuditor(requestId: string, body: {
        auditorId: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./retirement.service").RetirementRequest;
    }>;
    submitAuditReview(requestId: string, body: {
        decision: 'APPROVE' | 'REJECT';
        auditNotes?: string;
        correctionsRequested?: any;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./retirement.service").RetirementRequest;
    }>;
    getRetirementCertificates(page: number, limit: number, companyId?: string): Promise<{
        success: boolean;
        data: {
            certificates: any;
            pagination: {
                currentPage: number;
                totalPages: number;
                totalItems: any;
                itemsPerPage: number;
            };
        };
    }>;
    getRetirementCertificateById(certificateId: string): Promise<{
        success: boolean;
        data: import("./retirement.service").RetirementCertificate;
    }>;
    getRetirementStats(companyId?: string): Promise<{
        success: boolean;
        data: {
            totalRequests: any;
            pendingRequests: any;
            approvedRequests: any;
            completedRequests: any;
            rejectedRequests: any;
            totalRetirements: any;
            pendingRetirements: any;
            completedRetirements: any;
        };
    }>;
}
