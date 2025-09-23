import { AuditsService } from './audits.service';
import { CreateAuditDto, AuditType, AuditPriority } from './dto/create-audit.dto';
import { SubmitAuditFindingsDto } from './dto/submit-audit-findings.dto';
export declare class AuditsController {
    private auditsService;
    constructor(auditsService: AuditsService);
    createAudit(createAuditDto: CreateAuditDto): Promise<{
        success: boolean;
        message: string;
        data: import("./audits.service").Audit;
    }>;
    getAudits(page: number, limit: number, assignedTo?: string, status?: string, auditType?: AuditType, priority?: AuditPriority): Promise<{
        success: boolean;
        data: {
            audits: {
                id: string;
                auditType: AuditType;
                entityId: string;
                entityType: string;
                title: string;
                description: string;
                priority: AuditPriority;
                status: "PENDING" | "ASSIGNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
                requestedBy: string;
                assignedTo: string;
                requestedCompletionDate: Date;
                createdDate: Date;
                lastUpdated: Date;
            }[];
            pagination: {
                currentPage: number;
                totalPages: number;
                totalItems: number;
                itemsPerPage: number;
            };
        };
    }>;
    getAuditStats(auditorId?: string): Promise<{
        success: boolean;
        data: {
            totalAudits: number;
            pendingAudits: number;
            inProgressAudits: number;
            completedAudits: number;
            totalRetirementVerifications: number;
            pendingRetirementVerifications: number;
            verifiedRetirements: number;
            averageAuditTime: number;
        };
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        data: {
            totalAudits: number;
            pendingAudits: number;
            inProgressAudits: number;
            completedAudits: number;
            totalRetirementVerifications: number;
            pendingRetirementVerifications: number;
            verifiedRetirements: number;
            averageAuditTime: number;
        };
    }>;
    getAuditById(auditId: string): Promise<{
        success: boolean;
        data: import("./audits.service").Audit;
    }>;
    assignAuditor(auditId: string, body: {
        auditorId: string;
        expectedCompletionDate: string;
        workloadHours?: number;
        specialNotes?: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./audits.service").AuditAssignment;
    }>;
    acceptAuditAssignment(auditId: string): Promise<{
        success: boolean;
        message: string;
        data: import("./audits.service").AuditAssignment;
    }>;
    submitAuditFindings(auditId: string, submitAuditFindingsDto: SubmitAuditFindingsDto, files?: Express.Multer.File[]): Promise<{
        success: boolean;
        message: string;
        data: import("./audits.service").AuditFindings;
    }>;
    getAuditFindings(auditId: string): Promise<{
        success: boolean;
        data: import("./audits.service").AuditFindings;
    }>;
    getAuditHistory(entityId: string, entityType?: string): Promise<{
        success: boolean;
        data: {
            id: string;
            auditType: string;
            entityId: string;
            entityType: string;
            title: string;
            description: string;
            priority: AuditPriority;
            status: string;
            requestedBy: string;
            assignedTo: string;
            requestedCompletionDate: Date;
            createdDate: Date;
            lastUpdated: Date;
        }[];
    }>;
    cancelAudit(auditId: string, body: {
        reason: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: import("./audits.service").Audit;
    }>;
}
