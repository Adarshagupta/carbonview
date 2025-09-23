import { CreateAuditDto, AuditType, AuditPriority } from './dto/create-audit.dto';
import { SubmitAuditFindingsDto, AuditDecision } from './dto/submit-audit-findings.dto';
import { StorageService } from '../storage/storage.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
export interface Audit {
    id: string;
    auditType: AuditType;
    entityId: string;
    entityType: string;
    title: string;
    description?: string;
    priority: AuditPriority;
    status: 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
    requestedBy: string;
    assignedTo?: string;
    requestedCompletionDate: Date;
    actualCompletionDate?: Date;
    auditCriteria: any[];
    specialInstructions?: string;
    createdDate: Date;
    lastUpdated: Date;
    metadata?: any;
}
export interface AuditFindings {
    auditId: string;
    auditorId: string;
    decision: AuditDecision;
    overallScore: number;
    executiveSummary: string;
    findings: any[];
    criterionResults: any[];
    approvalConditions?: string[];
    requiredCorrections?: string[];
    recommendations?: string[];
    additionalNotes?: string;
    supportingDocuments?: string[];
    submissionDate: Date;
}
export interface AuditAssignment {
    id: string;
    auditId: string;
    auditorId: string;
    assignedBy: string;
    assignedDate: Date;
    acceptedDate?: Date;
    expectedCompletionDate: Date;
    status: 'ASSIGNED' | 'ACCEPTED' | 'DECLINED' | 'COMPLETED';
    workloadHours?: number;
    specialNotes?: string;
}
export declare class AuditsService {
    private storageService;
    private notificationsService;
    private prisma;
    private readonly logger;
    constructor(storageService: StorageService, notificationsService: NotificationsService, prisma: PrismaService);
    createAudit(requestedBy: string, createAuditDto: CreateAuditDto): Promise<Audit>;
    getAudits(assignedTo?: string, status?: string, auditType?: AuditType, priority?: AuditPriority, page?: number, limit?: number): Promise<{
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
    }>;
    getAuditById(auditId: string): Promise<Audit>;
    assignAuditor(auditId: string, auditorId: string, assignedBy: string, expectedCompletionDate: Date, workloadHours?: number, specialNotes?: string): Promise<AuditAssignment>;
    acceptAuditAssignment(auditorId: string, auditId: string): Promise<AuditAssignment>;
    submitAuditFindings(auditorId: string, auditId: string, findingsDto: SubmitAuditFindingsDto): Promise<AuditFindings>;
    getAuditFindings(auditId: string): Promise<AuditFindings | null>;
    getAuditHistory(entityId: string, entityType: string): Promise<{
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
    }[]>;
    getAuditStats(auditorId?: string): Promise<{
        totalAudits: number;
        pendingAudits: number;
        inProgressAudits: number;
        completedAudits: number;
        totalRetirementVerifications: number;
        pendingRetirementVerifications: number;
        verifiedRetirements: number;
        averageAuditTime: number;
    }>;
    cancelAudit(auditId: string, reason: string): Promise<Audit>;
}
