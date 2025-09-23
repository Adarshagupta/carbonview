import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { StorageService } from '../storage/storage.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

export interface Certificate {
  id: string;
  certificateNumber: string;
  projectId: string;
  creditQuantity: number;
  creditSerialNumbers: string[];
  issueDate: Date;
  expiryDate: Date;
  status: 'ACTIVE' | 'EXPIRED' | 'REVOKED';
  verificationHash: string;
  issuerId: string;
  holderId: string;
  certificateData: any;
  createdDate: Date;
  lastUpdated: Date;
}

export interface CertificateTemplate {
  id: string;
  name: string;
  description: string;
  templateData: any;
  isActive: boolean;
  createdDate: Date;
}

export interface CertificateVerification {
  certificateId: string;
  verificationStatus: 'VALID' | 'INVALID' | 'EXPIRED' | 'REVOKED';
  verificationDetails: any;
}

@Injectable()
export class CertificatesService {
  private readonly logger = new Logger(CertificatesService.name);

  constructor(
    private storageService: StorageService,
    private notificationsService: NotificationsService,
    private prisma: PrismaService,
  ) {
    this.initializeTemplates();
  }

  private initializeTemplates() {
    // Initialize default certificate templates
    const templates: CertificateTemplate[] = [
      {
        id: 'template_1',
        name: 'Standard Carbon Credit Certificate',
        description: 'Standard certificate for carbon credit projects',
        templateData: {
          layout: 'standard',
          fields: ['projectName', 'creditQuantity', 'issueDate', 'expiryDate'],
          styling: 'default',
        },
        isActive: true,
        createdDate: new Date(),
      },
      {
        id: 'template_2',
        name: 'Premium Carbon Credit Certificate',
        description: 'Premium certificate with enhanced design',
        templateData: {
          layout: 'premium',
          fields: ['projectName', 'creditQuantity', 'issueDate', 'expiryDate', 'verificationHash'],
          styling: 'premium',
        },
        isActive: true,
        createdDate: new Date(),
      },
    ];
  }

  async createCertificate(
    issuerId: string,
    createDto: CreateCertificateDto,
  ): Promise<Certificate> {
    return this.generateCertificate(issuerId, createDto);
  }

  async generateCertificate(
    issuerId: string,
    generateDto: CreateCertificateDto,
  ): Promise<Certificate> {
    try {
      const certificate = await (this.prisma as any).certificate.create({
        data: {
          certificateNumber: `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          projectId: generateDto.entityId,
          creditQuantity: generateDto.creditsAmount,
          creditSerialNumbers: JSON.stringify([]),
          issueDate: new Date(),
          expiryDate: new Date(Date.now() + generateDto.validityPeriodDays * 24 * 60 * 60 * 1000),
          status: 'ISSUED',
          verificationHash: `hash-${Date.now()}`,
          issuerId,
          holderId: generateDto.recipientId,
        }
      });

      this.logger.log(`Certificate generated: ${certificate.certificateNumber}`);

      return {
        id: certificate.id,
        certificateNumber: certificate.certificateNumber,
        projectId: certificate.projectId,
        creditQuantity: certificate.creditQuantity,
        creditSerialNumbers: JSON.parse(certificate.creditSerialNumbers),
        issueDate: certificate.issueDate,
        expiryDate: certificate.expiryDate,
        status: certificate.status,
        verificationHash: certificate.verificationHash,
        issuerId: certificate.issuerId,
        holderId: certificate.holderId,
        certificateData: generateDto.certificateData,
        createdDate: certificate.createdAt,
        lastUpdated: certificate.updatedAt,
      };
    } catch (error) {
      this.logger.error('Error generating certificate:', error);
      throw error;
    }
  }

  async getCertificates(
    holderId?: string,
    issuerId?: string,
    status?: string,
    page = 1,
    limit = 10,
  ) {
    try {
      const where: any = {};

      if (holderId) {
        where.holderId = holderId;
    }

      if (issuerId) {
        where.issuerId = issuerId;
    }

    if (status) {
        where.status = status;
      }

      const [certificates, totalCount] = await Promise.all([
        (this.prisma as any).certificate.findMany({
          where,
          include: {
            project: {
              select: {
                id: true,
                projectName: true,
                projectType: true
              }
            },
            issuer: {
              select: {
                id: true,
                email: true,
                role: true
              }
            },
            holder: {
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
        (this.prisma as any).certificate.count({ where })
      ]);

    return {
        certificates: certificates.map(certificate => ({
          id: certificate.id,
          certificateNumber: certificate.certificateNumber,
          projectId: certificate.projectId,
          creditQuantity: certificate.creditQuantity,
          creditSerialNumbers: JSON.parse(certificate.creditSerialNumbers),
          issueDate: certificate.issueDate,
          expiryDate: certificate.expiryDate,
          status: certificate.status,
          verificationHash: certificate.verificationHash,
          issuerId: certificate.issuerId,
          holderId: certificate.holderId,
          certificateData: {},
          createdDate: certificate.createdAt,
          lastUpdated: certificate.updatedAt,
        })),
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      this.logger.error('Error fetching certificates:', error);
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

  async getCertificateById(certificateId: string): Promise<Certificate> {
    try {
      const certificate = await (this.prisma as any).certificate.findUnique({
        where: { id: certificateId },
        include: {
          project: {
            select: {
              id: true,
              projectName: true,
              projectType: true
            }
          },
          issuer: {
            select: {
              id: true,
              email: true,
              role: true
            }
          },
          holder: {
            select: {
              id: true,
              email: true,
              role: true
            }
          }
        }
      });

    if (!certificate) {
      throw new NotFoundException('Certificate not found');
    }

      return {
        id: certificate.id,
        certificateNumber: certificate.certificateNumber,
        projectId: certificate.projectId,
        creditQuantity: certificate.creditQuantity,
        creditSerialNumbers: JSON.parse(certificate.creditSerialNumbers),
        issueDate: certificate.issueDate,
        expiryDate: certificate.expiryDate,
        status: certificate.status,
        verificationHash: certificate.verificationHash,
        issuerId: certificate.issuerId,
        holderId: certificate.holderId,
        certificateData: {},
        createdDate: certificate.createdAt,
        lastUpdated: certificate.updatedAt,
      };
    } catch (error) {
      this.logger.error('Error fetching certificate:', error);
      throw error;
    }
  }

  async getCertificateByNumber(certificateNumber: string): Promise<Certificate> {
    try {
      const certificate = await (this.prisma as any).certificate.findFirst({
        where: { certificateNumber },
        include: {
          project: {
            select: {
              id: true,
              projectName: true,
              projectType: true
            }
          },
          issuer: {
            select: {
              id: true,
              email: true,
              role: true
            }
          }
        }
      });

    if (!certificate) {
      throw new NotFoundException('Certificate not found');
    }

      return {
        id: certificate.id,
        certificateNumber: certificate.certificateNumber,
        projectId: certificate.projectId,
        creditQuantity: certificate.creditQuantity,
        creditSerialNumbers: JSON.parse(certificate.creditSerialNumbers || '[]'),
        issueDate: certificate.issueDate,
        expiryDate: certificate.expiryDate,
        status: certificate.status,
        verificationHash: certificate.verificationHash,
        issuerId: certificate.issuerId,
        holderId: certificate.holderId,
        certificateData: {},
        createdDate: certificate.createdAt,
        lastUpdated: certificate.updatedAt,
      };
    } catch (error) {
      this.logger.error('Error fetching certificate by number:', error);
      throw new NotFoundException('Certificate not found');
    }
  }

  async updateCertificateStatus(
    certificateId: string,
    status: string,
    notes?: string,
  ): Promise<Certificate> {
    try {
      const certificate = await (this.prisma as any).certificate.update({
        where: { id: certificateId },
        data: {
          status,
          metadata: notes ? JSON.stringify({ notes }) : undefined,
        }
      });

      return this.getCertificateById(certificateId);
    } catch (error) {
      this.logger.error('Error updating certificate status:', error);
      throw new BadRequestException('Failed to update certificate status');
    }
  }

  async verifyCertificate(certificateId: string): Promise<CertificateVerification> {
    try {
      const certificate = await (this.prisma as any).certificate.findUnique({
        where: { id: certificateId }
      });

    if (!certificate) {
      return {
          certificateId,
          verificationStatus: 'INVALID',
          verificationDetails: { error: 'Certificate not found' },
        };
      }

      const now = new Date();
      let verificationStatus: 'VALID' | 'INVALID' | 'EXPIRED' | 'REVOKED' = 'VALID';

      if (certificate.status === 'REVOKED') {
        verificationStatus = 'REVOKED';
      } else if (certificate.status === 'EXPIRED' || certificate.expiryDate < now) {
        verificationStatus = 'EXPIRED';
      } else if (certificate.status !== 'ACTIVE') {
        verificationStatus = 'INVALID';
      }

      return {
        certificateId,
        verificationStatus,
      verificationDetails: {
        certificateNumber: certificate.certificateNumber,
          status: certificate.status,
          issueDate: certificate.issueDate,
          expiryDate: certificate.expiryDate,
          verificationHash: certificate.verificationHash,
        },
      };
    } catch (error) {
      this.logger.error('Error verifying certificate:', error);
    return {
        certificateId,
        verificationStatus: 'INVALID',
        verificationDetails: { error: 'Verification failed' },
      };
    }
  }

  async revokeCertificate(
    certificateId: string,
    reason: string,
    revokedBy: string,
  ): Promise<Certificate> {
    try {
      const certificate = await (this.prisma as any).certificate.findUnique({
        where: { id: certificateId }
      });

    if (!certificate) {
      throw new NotFoundException('Certificate not found');
    }

      if (certificate.status === 'REVOKED') {
        throw new BadRequestException('Certificate is already revoked');
      }

      await (this.prisma as any).certificate.update({
        where: { id: certificateId },
        data: { status: 'REVOKED' }
      });

      this.logger.log(`Certificate revoked: ${certificateId}, Reason: ${reason}`);

      return {
        id: certificate.id,
        certificateNumber: certificate.certificateNumber,
        projectId: certificate.projectId,
        creditQuantity: certificate.creditQuantity,
        creditSerialNumbers: JSON.parse(certificate.creditSerialNumbers),
        issueDate: certificate.issueDate,
        expiryDate: certificate.expiryDate,
        status: 'REVOKED',
        verificationHash: certificate.verificationHash,
        issuerId: certificate.issuerId,
        holderId: certificate.holderId,
        certificateData: {},
        createdDate: certificate.createdAt,
        lastUpdated: new Date(),
      };
    } catch (error) {
      this.logger.error('Error revoking certificate:', error);
      throw error;
    }
  }

  async getCertificateTemplates(): Promise<CertificateTemplate[]> {
    return [
      {
        id: 'template_1',
        name: 'Standard Carbon Credit Certificate',
        description: 'Standard certificate for carbon credit projects',
        templateData: {
          layout: 'standard',
          fields: ['projectName', 'creditQuantity', 'issueDate', 'expiryDate'],
          styling: 'default',
        },
        isActive: true,
        createdDate: new Date(),
      },
      {
        id: 'template_2',
        name: 'Premium Carbon Credit Certificate',
        description: 'Premium certificate with enhanced design',
        templateData: {
          layout: 'premium',
          fields: ['projectName', 'creditQuantity', 'issueDate', 'expiryDate', 'verificationHash'],
          styling: 'premium',
        },
        isActive: true,
        createdDate: new Date(),
      },
    ];
  }

  async downloadCertificate(certificateId: string): Promise<Buffer> {
    try {
      const certificate = await (this.prisma as any).certificate.findUnique({
        where: { id: certificateId }
      });

      if (!certificate) {
        throw new NotFoundException('Certificate not found');
      }

      // Generate PDF certificate (mock implementation)
      const certificateData = {
        certificateNumber: certificate.certificateNumber,
        projectId: certificate.projectId,
        creditQuantity: certificate.creditQuantity,
        issueDate: certificate.issueDate,
        expiryDate: certificate.expiryDate,
        verificationHash: certificate.verificationHash,
      };

      // In a real implementation, you would generate a PDF here
      const mockPdfBuffer = Buffer.from(JSON.stringify(certificateData));

      this.logger.log(`Certificate downloaded: ${certificateId}`);

      return mockPdfBuffer;
    } catch (error) {
      this.logger.error('Error downloading certificate:', error);
      throw error;
    }
  }

  async getCertificateStats() {
    try {
      const [
        totalCertificates,
        activeCertificates,
        expiredCertificates,
        revokedCertificates,
      ] = await Promise.all([
        (this.prisma as any).certificate.count(),
        (this.prisma as any).certificate.count({ where: { status: 'ACTIVE' } }),
        (this.prisma as any).certificate.count({ where: { status: 'EXPIRED' } }),
        (this.prisma as any).certificate.count({ where: { status: 'REVOKED' } }),
      ]);

    return {
      totalCertificates,
        activeCertificates,
        expiredCertificates,
      revokedCertificates,
      };
    } catch (error) {
      this.logger.error('Error fetching certificate stats:', error);
      return {
        totalCertificates: 0,
        activeCertificates: 0,
        expiredCertificates: 0,
        revokedCertificates: 0,
      };
    }
  }
}