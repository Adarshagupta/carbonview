import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { CreateAuditDto, AuditType, AuditPriority } from './dto/create-audit.dto';
import { SubmitAuditFindingsDto, AuditDecision, FindingSeverity } from './dto/submit-audit-findings.dto';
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

@Injectable()
export class AuditsService {
  private readonly logger = new Logger(AuditsService.name);

  constructor(
    private storageService: StorageService,
    private notificationsService: NotificationsService,
    private prisma: PrismaService,
  ) {}

  async createAudit(
    requestedBy: string,
    createAuditDto: CreateAuditDto,
  ): Promise<Audit> {
    try {
      const audit = await this.prisma.auditRequest.create({
        data: {
          entityId: createAuditDto.entityId,
          entityType: createAuditDto.entityType,
          auditType: createAuditDto.auditType,
          description: createAuditDto.description,
          status: 'PENDING',
          requestedById: requestedBy,
          auditDate: new Date(createAuditDto.requestedCompletionDate),
        }
      });

      this.logger.log(`Audit created: ${audit.id} - ${createAuditDto.title}`);

      return {
        id: audit.id,
        auditType: audit.auditType as AuditType,
        entityId: audit.entityId,
        entityType: audit.entityType,
        title: createAuditDto.title,
        description: audit.description,
        priority: createAuditDto.priority,
        status: audit.status as 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED',
        requestedBy: audit.requestedById,
        requestedCompletionDate: audit.auditDate,
        auditCriteria: createAuditDto.auditCriteria,
        specialInstructions: createAuditDto.specialInstructions,
        createdDate: audit.createdAt,
        lastUpdated: audit.updatedAt,
        metadata: createAuditDto.metadata,
      };
    } catch (error) {
      this.logger.error('Error creating audit:', error);
      throw error;
    }
  }

  async getAudits(
    assignedTo?: string,
    status?: string,
    auditType?: AuditType,
    priority?: AuditPriority,
    page = 1,
    limit = 10,
  ) {
    try {
      const where: any = {};

      if (assignedTo) {
        where.assignedAuditorId = assignedTo;
      }

      if (status) {
        where.status = status;
      }

      if (auditType) {
        where.auditType = auditType;
      }

      const [audits, totalCount] = await Promise.all([
        this.prisma.auditRequest.findMany({
          
          where,
          include: {
            requestedBy: {
              select: {
                id: true,
                email: true,
                role: true
              }
            },
            assignedAuditor: {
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
        this.prisma.auditRequest.count({ where })
      ]);

      return {
        audits: audits.map(audit => ({
          id: audit.id,
          auditType: audit.auditType as AuditType,
          entityId: audit.entityId,
          entityType: audit.entityType,
          title: `Audit for ${audit.entityType}`,
          description: audit.description,
          priority: AuditPriority.MEDIUM,
          status: audit.status as 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED',
          requestedBy: audit.requestedById,
          assignedTo: audit.assignedAuditorId,
          requestedCompletionDate: audit.auditDate,
          createdDate: audit.createdAt,
          lastUpdated: audit.updatedAt,
        })),
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      this.logger.error('Error fetching audits:', error);
      return {
        audits: [],
        pagination: {
          currentPage: page,
          totalPages: 0,
          totalItems: 0,
          itemsPerPage: limit,
        },
      };
    }
  }

  async getAuditById(auditId: string): Promise<Audit> {
    try {
      const audit = await this.prisma.auditRequest.findUnique({
        where: { id: auditId },
        include: {
          requestedBy: {
            select: {
              id: true,
              email: true,
              role: true
            }
          },
          assignedAuditor: {
            select: {
              id: true,
              email: true,
              role: true
            }
          }
        }
      });

      if (!audit) {
        throw new NotFoundException('Audit not found');
      }

      return {
        id: audit.id,
        auditType: audit.auditType as AuditType,
        entityId: audit.entityId,
        entityType: audit.entityType,
        title: `Audit for ${audit.entityType}`,
        description: audit.description,
        priority: AuditPriority.MEDIUM,
        status: audit.status as 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED',
        requestedBy: audit.requestedById,
        assignedTo: audit.assignedAuditorId,
        requestedCompletionDate: audit.auditDate,
        auditCriteria: [], // Default empty array
        createdDate: audit.createdAt,
        lastUpdated: audit.updatedAt,
      };
    } catch (error) {
      this.logger.error('Error fetching audit by ID:', error);
      throw error;
    }
  }

  async assignAuditor(
    auditId: string,
    auditorId: string,
    assignedBy: string,
    expectedCompletionDate: Date,
    workloadHours?: number,
    specialNotes?: string,
  ): Promise<AuditAssignment> {
    try {
      const audit = await this.prisma.auditRequest.findUnique({
        where: { id: auditId }
      });

      if (!audit) {
        throw new NotFoundException('Audit not found');
      }

      if (audit.status !== 'PENDING') {
        throw new BadRequestException('Audit is not in pending status');
      }

      // Update audit with assignment
      await this.prisma.auditRequest.update({
        where: { id: auditId },
        data: {
          assignedAuditorId: auditorId,
          status: 'ASSIGNED',
        }
      });

      this.logger.log(`Audit ${auditId} assigned to auditor ${auditorId}`);

      return {
        id: `assignment_${Date.now()}`,
        auditId,
        auditorId,
        assignedBy,
        assignedDate: new Date(),
        expectedCompletionDate,
        status: 'ASSIGNED',
        workloadHours,
        specialNotes,
      };
    } catch (error) {
      this.logger.error('Error assigning auditor:', error);
      throw error;
    }
  }

  async acceptAuditAssignment(auditorId: string, auditId: string): Promise<AuditAssignment> {
    try {
      const audit = await this.prisma.auditRequest.findUnique({
        where: { id: auditId }
      });

      if (!audit) {
        throw new NotFoundException('Audit not found');
      }

      if (audit.assignedAuditorId !== auditorId) {
        throw new BadRequestException('You are not assigned to this audit');
      }

      if (audit.status !== 'ASSIGNED') {
        throw new BadRequestException('Audit is not in assigned status');
      }

      // Update audit status
      await this.prisma.auditRequest.update({
        where: { id: auditId },
        data: { status: 'IN_PROGRESS' }
      });

      this.logger.log(`Audit assignment accepted: ${auditId} by ${auditorId}`);

      return {
        id: `assignment_${Date.now()}`,
        auditId,
        auditorId,
        assignedBy: audit.requestedById,
        assignedDate: audit.createdAt,
        acceptedDate: new Date(),
        expectedCompletionDate: audit.auditDate,
        status: 'ACCEPTED',
      };
    } catch (error) {
      this.logger.error('Error accepting audit assignment:', error);
      throw error;
    }
  }

  async submitAuditFindings(
    auditorId: string,
    auditId: string,
    findingsDto: SubmitAuditFindingsDto,
  ): Promise<AuditFindings> {
    try {
      const audit = await this.prisma.auditRequest.findUnique({
        where: { id: auditId }
      });

      if (!audit) {
        throw new NotFoundException('Audit not found');
      }

      if (audit.assignedAuditorId !== auditorId) {
        throw new BadRequestException('You are not assigned to this audit');
      }

      if (audit.status !== 'IN_PROGRESS') {
        throw new BadRequestException('Audit is not in progress');
      }

      // Update audit status to completed
      await this.prisma.auditRequest.update({
        where: { id: auditId },
        data: { status: 'COMPLETED' }
      });

      const findings: AuditFindings = {
        auditId,
        auditorId,
        decision: findingsDto.decision,
        overallScore: findingsDto.overallScore,
        executiveSummary: findingsDto.executiveSummary,
        findings: findingsDto.findings,
        criterionResults: findingsDto.criterionResults,
        approvalConditions: findingsDto.approvalConditions,
        requiredCorrections: findingsDto.requiredCorrections,
        recommendations: findingsDto.recommendations,
        additionalNotes: findingsDto.additionalNotes,
        supportingDocuments: findingsDto.supportingDocuments,
        submissionDate: new Date(),
      };

      this.logger.log(`Audit findings submitted: ${auditId} by ${auditorId}`);

      return findings;
    } catch (error) {
      this.logger.error('Error submitting audit findings:', error);
      throw error;
    }
  }

  async getAuditFindings(auditId: string): Promise<AuditFindings | null> {
    try {
      const audit = await this.prisma.auditRequest.findUnique({
        where: { id: auditId }
      });

      if (!audit) {
        throw new NotFoundException('Audit not found');
      }

      // Get audit findings from database
      const findings = await this.prisma.auditFindings.findFirst({
        where: { auditId },
        orderBy: { submissionDate: 'desc' },
      });

      if (!findings) {
        return null;
      }

      return {
        auditId: findings.auditId,
        auditorId: findings.auditorId,
        decision: findings.decision as AuditDecision,
        overallScore: findings.overallScore,
        executiveSummary: findings.executiveSummary,
        findings: JSON.parse(findings.findings || '[]'),
        criterionResults: JSON.parse(findings.criterionResults || '[]'),
        approvalConditions: findings.approvalConditions ? JSON.parse(findings.approvalConditions) : undefined,
        requiredCorrections: findings.requiredCorrections ? JSON.parse(findings.requiredCorrections) : undefined,
        recommendations: findings.recommendations ? JSON.parse(findings.recommendations) : undefined,
        additionalNotes: findings.additionalNotes,
        supportingDocuments: findings.supportingDocuments ? JSON.parse(findings.supportingDocuments) : undefined,
        submissionDate: findings.submissionDate,
      };
    } catch (error) {
      this.logger.error('Error fetching audit findings:', error);
      return null;
    }
  }

  async getAuditHistory(entityId: string, entityType: string) {
    try {
      const audits = await this.prisma.auditRequest.findMany({
        where: {
          entityId,
          entityType,
        },
        orderBy: { createdAt: 'desc' },
      });

      return audits.map(audit => ({
        id: audit.id,
        auditType: audit.auditType,
        entityId: audit.entityId,
        entityType: audit.entityType,
        title: `Audit for ${audit.entityType}`,
        description: audit.description,
        priority: AuditPriority.MEDIUM,
        status: audit.status,
        requestedBy: audit.requestedById,
        assignedTo: audit.assignedAuditorId,
        requestedCompletionDate: audit.auditDate,
        createdDate: audit.createdAt,
        lastUpdated: audit.updatedAt,
      }));
    } catch (error) {
      this.logger.error('Error getting audit history:', error);
      throw new BadRequestException('Failed to get audit history');
    }
  }

  async getAuditStats(auditorId?: string) {
    try {
      const [
        totalAudits,
        pendingAudits,
        inProgressAudits,
        completedAudits,
        totalRetirementVerifications,
        pendingRetirementVerifications,
        verifiedRetirements,
      ] = await Promise.all([
        this.prisma.auditRequest.count(),
        this.prisma.auditRequest.count({ where: { status: 'PENDING' } }),
        this.prisma.auditRequest.count({ where: { status: 'IN_PROGRESS' } }),
        this.prisma.auditRequest.count({ where: { status: 'COMPLETED' } }),
        this.prisma.retirementRequest.count(),
        this.prisma.retirementRequest.count({ where: { status: 'PENDING' } }),
        this.prisma.retirementRequest.count({ where: { status: 'APPROVED' } }),
      ]);

      return {
        totalAudits,
        pendingAudits,
        inProgressAudits,
        completedAudits,
        totalRetirementVerifications,
        pendingRetirementVerifications,
        verifiedRetirements,
        averageAuditTime: 7, // Mock value
      };
    } catch (error) {
      this.logger.error('Error fetching audit stats:', error);
      return {
        totalAudits: 0,
        pendingAudits: 0,
        inProgressAudits: 0,
        completedAudits: 0,
        totalRetirementVerifications: 0,
        pendingRetirementVerifications: 0,
        verifiedRetirements: 0,
        averageAuditTime: 0,
      };
    }
  }

  async cancelAudit(auditId: string, reason: string): Promise<Audit> {
    try {
      const audit = await this.prisma.auditRequest.findUnique({
        where: { id: auditId }
      });

      if (!audit) {
        throw new NotFoundException('Audit not found');
      }

      if (audit.status === 'COMPLETED') {
        throw new BadRequestException('Cannot cancel completed audit');
      }

      await this.prisma.auditRequest.update({
        where: { id: auditId },
        data: { status: 'CANCELLED' }
      });

      this.logger.log(`Audit cancelled: ${auditId}, Reason: ${reason}`);

      return {
        id: audit.id,
        auditType: audit.auditType as AuditType,
        entityId: audit.entityId,
        entityType: audit.entityType,
        title: `Audit for ${audit.entityType}`,
        description: audit.description,
        priority: AuditPriority.MEDIUM,
        status: 'CANCELLED' as 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED',
        requestedBy: audit.requestedById,
        assignedTo: audit.assignedAuditorId,
        requestedCompletionDate: audit.auditDate,
        auditCriteria: [], // Default empty array
        createdDate: audit.createdAt,
        lastUpdated: audit.updatedAt,
      };
    } catch (error) {
      this.logger.error('Error cancelling audit:', error);
      throw error;
    }
  }
}