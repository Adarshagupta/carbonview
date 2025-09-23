import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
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

@Injectable()
export class RetirementService {
  private readonly logger = new Logger(RetirementService.name);

  constructor(
    private storageService: StorageService,
    private blockchainService: BlockchainService,
    private prisma: PrismaService,
  ) {}

  async requestRetirement(
    companyId: string,
    requestRetirementDto: RequestRetirementDto,
    supportingFiles?: Express.Multer.File[],
  ): Promise<RetirementRequest> {
    try {
      // Upload supporting documents
      const documentHashes: string[] = [];
      if (supportingFiles) {
        for (const file of supportingFiles) {
          const uploadResult = await this.storageService.uploadFile(file);
          documentHashes.push(uploadResult.hash);
        }
      }

      const retirementRequest = await (this.prisma as any).retirementRequest.create({
        data: {
          retirementQuantity: requestRetirementDto.creditsToRetire,
          retirementReason: requestRetirementDto.retirementReason,
          status: 'PENDING',
          requestedById: companyId,
        }
      });

      this.logger.log(`Retirement request created: ${retirementRequest.id}`);

      return {
        id: retirementRequest.id,
      companyId,
        creditIds: [requestRetirementDto.tokenizedCreditId],
        retirementQuantity: retirementRequest.retirementQuantity,
        retirementReason: retirementRequest.retirementReason,
        beneficiary: requestRetirementDto.retirementJustification || 'Unknown',
        status: retirementRequest.status,
        requestedDate: retirementRequest.createdAt,
      supportingDocuments: documentHashes,
      metadata: requestRetirementDto.metadata,
    };
    } catch (error) {
      this.logger.error('Error creating retirement request:', error);
      throw error;
    }
  }

  async getRetirementRequests(
    companyId?: string,
    status?: string,
    page = 1,
    limit = 10,
  ) {
    try {
      const where: any = {};

    if (companyId) {
        where.requestedById = companyId;
      }

      if (status) {
        where.status = status;
      }

      const [requests, totalCount] = await Promise.all([
        (this.prisma as any).retirementRequest.findMany({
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
        (this.prisma as any).retirementRequest.count({ where })
      ]);

    return {
        requests: requests.map(request => ({
          id: request.id,
          companyId: request.requestedById,
          creditIds: [], // Not stored in current schema
          retirementQuantity: request.retirementQuantity,
          retirementReason: request.retirementReason,
          beneficiary: request.beneficiary,
          status: request.status,
          requestedDate: request.createdAt,
          approvedDate: request.retirementDate,
          auditorId: request.assignedAuditorId,
          auditorNotes: request.auditorNotes,
          supportingDocuments: [],
        })),
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      this.logger.error('Error fetching retirement requests:', error);
      return {
        requests: [],
      pagination: {
        currentPage: page,
          totalPages: 0,
          totalItems: 0,
        itemsPerPage: limit,
      },
    };
    }
  }

  async getRetirementRequestById(requestId: string): Promise<RetirementRequest> {
    try {
      const request = await (this.prisma as any).retirementRequest.findUnique({
        where: { id: requestId },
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

    if (!request) {
      throw new NotFoundException('Retirement request not found');
    }

      return {
        id: request.id,
        companyId: request.requestedById,
        creditIds: [],
        retirementQuantity: request.retirementQuantity,
        retirementReason: request.retirementReason,
        beneficiary: request.beneficiary,
        status: request.status,
        requestedDate: request.createdAt,
        approvedDate: request.retirementDate,
        auditorId: request.assignedAuditorId,
        auditorNotes: request.auditorNotes,
        supportingDocuments: [],
      };
    } catch (error) {
      this.logger.error('Error fetching retirement request:', error);
      throw error;
    }
  }

  async approveRetirementRequest(
    auditorId: string,
    requestId: string,
    notes?: string,
  ): Promise<RetirementRequest> {
    try {
      const request = await (this.prisma as any).retirementRequest.findUnique({
        where: { id: requestId }
      });

    if (!request) {
      throw new NotFoundException('Retirement request not found');
    }

      if (request.status !== 'PENDING') {
        throw new BadRequestException('Request is not in pending status');
      }

      await (this.prisma as any).retirementRequest.update({
        where: { id: requestId },
        data: {
          status: 'APPROVED',
          assignedAuditorId: auditorId,
          auditorNotes: notes,
          retirementDate: new Date(),
        }
      });

      this.logger.log(`Retirement request approved: ${requestId}`);

      return {
        id: request.id,
        companyId: request.requestedById,
        creditIds: [],
        retirementQuantity: request.retirementQuantity,
        retirementReason: request.retirementReason,
        beneficiary: request.beneficiary,
        status: 'APPROVED',
        requestedDate: request.createdAt,
        approvedDate: new Date(),
      auditorId,
        auditorNotes: notes,
        supportingDocuments: [],
      };
    } catch (error) {
      this.logger.error('Error approving retirement request:', error);
      throw error;
    }
  }

  async rejectRetirementRequest(
    auditorId: string,
    requestId: string,
    reason: string,
  ): Promise<RetirementRequest> {
    try {
      const request = await (this.prisma as any).retirementRequest.findUnique({
        where: { id: requestId }
      });

    if (!request) {
      throw new NotFoundException('Retirement request not found');
    }

      if (request.status !== 'PENDING') {
        throw new BadRequestException('Request is not in pending status');
      }

      await (this.prisma as any).retirementRequest.update({
        where: { id: requestId },
        data: {
          status: 'REJECTED',
          assignedAuditorId: auditorId,
          auditorNotes: reason,
        }
      });

      this.logger.log(`Retirement request rejected: ${requestId}`);

      return {
        id: request.id,
        companyId: request.requestedById,
        creditIds: [],
        retirementQuantity: request.retirementQuantity,
        retirementReason: request.retirementReason,
        beneficiary: request.beneficiary,
        status: 'REJECTED',
        requestedDate: request.createdAt,
        auditorId,
        auditorNotes: reason,
        supportingDocuments: [],
      };
    } catch (error) {
      this.logger.error('Error rejecting retirement request:', error);
      throw error;
    }
  }

  async completeRetirementRequest(
    requestId: string,
    transactionHash: string,
  ): Promise<RetirementRequest> {
    try {
      const request = await (this.prisma as any).retirementRequest.findUnique({
        where: { id: requestId }
      });

      if (!request) {
        throw new NotFoundException('Retirement request not found');
      }

      if (request.status !== 'APPROVED') {
        throw new BadRequestException('Request must be approved before completion');
      }

      await (this.prisma as any).retirementRequest.update({
        where: { id: requestId },
        data: {
          status: 'COMPLETED',
        }
      });

      this.logger.log(`Retirement request completed: ${requestId}`);

      return {
        id: request.id,
        companyId: request.requestedById,
        creditIds: [],
        retirementQuantity: request.retirementQuantity,
        retirementReason: request.retirementReason,
        beneficiary: request.beneficiary,
        status: 'COMPLETED',
        requestedDate: request.createdAt,
        approvedDate: request.retirementDate,
        completedDate: new Date(),
        supportingDocuments: [],
      };
    } catch (error) {
      this.logger.error('Error completing retirement request:', error);
      throw error;
    }
  }

  async getRetirementStats() {
    try {
      const [
        totalRequests,
        pendingRequests,
        approvedRequests,
        completedRequests,
        rejectedRequests,
      ] = await Promise.all([
        (this.prisma as any).retirementRequest.count(),
        (this.prisma as any).retirementRequest.count({ where: { status: 'PENDING' } }),
        (this.prisma as any).retirementRequest.count({ where: { status: 'APPROVED' } }),
        (this.prisma as any).retirementRequest.count({ where: { status: 'COMPLETED' } }),
        (this.prisma as any).retirementRequest.count({ where: { status: 'REJECTED' } }),
      ]);

      return {
        totalRequests,
        pendingRequests,
        approvedRequests,
        completedRequests,
        rejectedRequests,
        totalRetirements: completedRequests,
        pendingRetirements: pendingRequests,
        completedRetirements: completedRequests,
      };
    } catch (error) {
      this.logger.error('Error fetching retirement stats:', error);
      return {
        totalRequests: 0,
        pendingRequests: 0,
        approvedRequests: 0,
        completedRequests: 0,
        rejectedRequests: 0,
        totalRetirements: 0,
        pendingRetirements: 0,
        completedRetirements: 0,
      };
    }
  }

  async assignAuditor(
    requestId: string,
    auditorId: string,
  ): Promise<RetirementRequest> {
    try {
      const request = await (this.prisma as any).retirementRequest.findUnique({
        where: { id: requestId }
      });

      if (!request) {
        throw new NotFoundException('Retirement request not found');
      }

      await (this.prisma as any).retirementRequest.update({
        where: { id: requestId },
        data: {
          assignedAuditorId: auditorId,
        }
      });

      this.logger.log(`Auditor assigned to retirement request: ${requestId}`);

      return {
        id: request.id,
        companyId: request.requestedById,
        creditIds: [],
        retirementQuantity: request.retirementQuantity,
        retirementReason: request.retirementReason,
        beneficiary: request.beneficiary,
        status: request.status,
        requestedDate: request.createdAt,
        auditorId,
        supportingDocuments: [],
      };
    } catch (error) {
      this.logger.error('Error assigning auditor:', error);
      throw error;
    }
  }

  async submitAuditReview(
    requestId: string,
    auditorId: string,
    decision: 'APPROVE' | 'REJECT',
    notes?: string,
  ): Promise<RetirementRequest> {
    try {
      const request = await (this.prisma as any).retirementRequest.findUnique({
        where: { id: requestId }
      });

      if (!request) {
        throw new NotFoundException('Retirement request not found');
      }

      const newStatus = decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
      
      await (this.prisma as any).retirementRequest.update({
        where: { id: requestId },
        data: {
          status: newStatus,
          auditorNotes: notes,
        }
      });

      this.logger.log(`Audit review submitted for retirement request: ${requestId}`);

      return {
        id: request.id,
        companyId: request.requestedById,
        creditIds: [],
        retirementQuantity: request.retirementQuantity,
        retirementReason: request.retirementReason,
        beneficiary: request.beneficiary,
        status: newStatus,
        requestedDate: request.createdAt,
        auditorId,
        auditorNotes: notes,
        supportingDocuments: [],
      };
    } catch (error) {
      this.logger.error('Error submitting audit review:', error);
      throw error;
    }
  }

  async getRetirementCertificates(
    companyId: string,
    page = 1,
    limit = 10,
  ) {
    try {
      const [certificates, totalCount] = await Promise.all([
        (this.prisma as any).retirementRequest.findMany({
          where: {
            requestedById: companyId,
            status: 'COMPLETED'
          },
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        (this.prisma as any).retirementRequest.count({
          where: {
            requestedById: companyId,
            status: 'COMPLETED'
          }
        })
      ]);

    return {
        certificates: certificates.map(request => ({
          id: `cert_${request.id}`,
          retirementRequestId: request.id,
          certificateNumber: `RET-${request.id}`,
          issueDate: request.retirementDate || request.createdAt,
          expiryDate: new Date(request.retirementDate?.getTime() + 365 * 24 * 60 * 60 * 1000) || new Date(),
          retirementQuantity: request.retirementQuantity,
          beneficiary: request.beneficiary || 'Unknown',
          retirementReason: request.retirementReason,
          verificationHash: `hash_${request.id}`,
          companyEmissionsOffset: request.retirementQuantity,
          certificateData: {
            requestId: request.id,
            companyId: request.requestedById,
            retirementDate: request.retirementDate,
          },
        })),
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      this.logger.error('Error fetching retirement certificates:', error);
      return {
        certificates: [],
      pagination: {
        currentPage: page,
          totalPages: 0,
          totalItems: 0,
        itemsPerPage: limit,
      },
    };
    }
  }

  async getRetirementCertificateById(
    certificateId: string,
  ): Promise<RetirementCertificate> {
    try {
      const request = await (this.prisma as any).retirementRequest.findUnique({
        where: { id: certificateId }
      });

      if (!request) {
      throw new NotFoundException('Retirement certificate not found');
    }

      return {
        id: `cert_${request.id}`,
        retirementRequestId: request.id,
        certificateNumber: `RET-${request.id}`,
        issueDate: request.retirementDate || request.createdAt,
        expiryDate: new Date(request.retirementDate?.getTime() + 365 * 24 * 60 * 60 * 1000) || new Date(),
        retirementQuantity: request.retirementQuantity,
        beneficiary: request.beneficiary || 'Unknown',
        retirementReason: request.retirementReason,
        verificationHash: `hash_${request.id}`,
        companyEmissionsOffset: request.retirementQuantity,
        certificateData: {
          requestId: request.id,
          companyId: request.requestedById,
          retirementDate: request.retirementDate,
        },
      };
    } catch (error) {
      this.logger.error('Error fetching retirement certificate:', error);
      throw error;
    }
  }

  async generateRetirementCertificate(
    requestId: string,
  ): Promise<RetirementCertificate> {
    try {
      const request = await (this.prisma as any).retirementRequest.findUnique({
        where: { id: requestId }
      });

      if (!request) {
        throw new NotFoundException('Retirement request not found');
      }

      if (request.status !== 'COMPLETED') {
        throw new BadRequestException('Request must be completed to generate certificate');
      }

      const certificateNumber = `RET-${Date.now()}`;
      const issueDate = new Date();
      const expiryDate = new Date();
      expiryDate.setFullYear(expiryDate.getFullYear() + 1);

      const certificate: RetirementCertificate = {
        id: `cert_${Date.now()}`,
        retirementRequestId: requestId,
        certificateNumber,
        issueDate,
        expiryDate,
        retirementQuantity: request.retirementQuantity,
        beneficiary: request.beneficiary || 'Unknown',
        retirementReason: request.retirementReason,
        verificationHash: `hash_${Date.now()}`,
        companyEmissionsOffset: request.retirementQuantity,
        certificateData: {
          requestId,
          companyId: request.requestedById,
          retirementDate: request.retirementDate,
        },
      };

      this.logger.log(`Retirement certificate generated: ${certificateNumber}`);

      return certificate;
    } catch (error) {
      this.logger.error('Error generating retirement certificate:', error);
      throw error;
    }
  }
}