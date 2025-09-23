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
export declare class CertificatesService {
    private storageService;
    private notificationsService;
    private prisma;
    private readonly logger;
    constructor(storageService: StorageService, notificationsService: NotificationsService, prisma: PrismaService);
    private initializeTemplates;
    createCertificate(issuerId: string, createDto: CreateCertificateDto): Promise<Certificate>;
    generateCertificate(issuerId: string, generateDto: CreateCertificateDto): Promise<Certificate>;
    getCertificates(holderId?: string, issuerId?: string, status?: string, page?: number, limit?: number): Promise<{
        certificates: any;
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: any;
            itemsPerPage: number;
        };
    }>;
    getCertificateById(certificateId: string): Promise<Certificate>;
    getCertificateByNumber(certificateNumber: string): Promise<Certificate>;
    updateCertificateStatus(certificateId: string, status: string, notes?: string): Promise<Certificate>;
    verifyCertificate(certificateId: string): Promise<CertificateVerification>;
    revokeCertificate(certificateId: string, reason: string, revokedBy: string): Promise<Certificate>;
    getCertificateTemplates(): Promise<CertificateTemplate[]>;
    downloadCertificate(certificateId: string): Promise<Buffer>;
    getCertificateStats(): Promise<{
        totalCertificates: any;
        activeCertificates: any;
        expiredCertificates: any;
        revokedCertificates: any;
    }>;
}
