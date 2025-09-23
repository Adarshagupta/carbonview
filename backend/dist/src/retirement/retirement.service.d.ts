import { RequestRetirementDto } from './dto/request-retirement.dto';
import { StorageService } from '../storage/storage.service';
import { BlockchainService } from '../blockchain/blockchain.service';
import { PrismaService } from '../prisma/prisma.service';
export interface RetirementRequest {
    id: string;
    companyId: string;
    creditIds: string[];
    retirementQuantity: number;
    retirementReason: string;
    beneficiary?: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
    requestedDate: Date;
    approvedDate?: Date;
    completedDate?: Date;
    auditorId?: string;
    auditorNotes?: string;
    supportingDocuments: string[];
    metadata?: any;
}
export interface RetirementAudit {
    id: string;
    retirementRequestId: string;
    auditorId: string;
    auditDate: Date;
    findings: any[];
    recommendations: string[];
    decision: 'APPROVE' | 'REJECT' | 'REQUEST_MORE_INFO';
    notes?: string;
    supportingDocuments: string[];
}
export interface RetirementCertificate {
    id: string;
    retirementRequestId: string;
    certificateNumber: string;
    issueDate: Date;
    expiryDate: Date;
    retirementQuantity: number;
    beneficiary: string;
    retirementReason: string;
    verificationHash: string;
    companyEmissionsOffset?: number;
    certificateData: any;
}
export declare class RetirementService {
    private storageService;
    private blockchainService;
    private prisma;
    private readonly logger;
    constructor(storageService: StorageService, blockchainService: BlockchainService, prisma: PrismaService);
    requestRetirement(companyId: string, requestRetirementDto: RequestRetirementDto, supportingFiles?: Express.Multer.File[]): Promise<RetirementRequest>;
    getRetirementRequests(companyId?: string, status?: string, page?: number, limit?: number): Promise<{
        requests: any;
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: any;
            itemsPerPage: number;
        };
    }>;
    getRetirementRequestById(requestId: string): Promise<RetirementRequest>;
    approveRetirementRequest(auditorId: string, requestId: string, notes?: string): Promise<RetirementRequest>;
    rejectRetirementRequest(auditorId: string, requestId: string, reason: string): Promise<RetirementRequest>;
    completeRetirementRequest(requestId: string, transactionHash: string): Promise<RetirementRequest>;
    getRetirementStats(): Promise<{
        totalRequests: any;
        pendingRequests: any;
        approvedRequests: any;
        completedRequests: any;
        rejectedRequests: any;
        totalRetirements: any;
        pendingRetirements: any;
        completedRetirements: any;
    }>;
    assignAuditor(requestId: string, auditorId: string): Promise<RetirementRequest>;
    submitAuditReview(requestId: string, auditorId: string, decision: 'APPROVE' | 'REJECT', notes?: string): Promise<RetirementRequest>;
    getRetirementCertificates(companyId: string, page?: number, limit?: number): Promise<{
        certificates: any;
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: any;
            itemsPerPage: number;
        };
    }>;
    getRetirementCertificateById(certificateId: string): Promise<RetirementCertificate>;
    generateRetirementCertificate(requestId: string): Promise<RetirementCertificate>;
}
