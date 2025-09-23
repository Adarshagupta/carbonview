import { CertificatesService } from './certificates.service';
import { CreateCertificateDto, CertificateType, CertificateStatus } from './dto/create-certificate.dto';
import { VerifyCertificateDto, UpdateCertificateStatusDto } from './dto/verify-certificate.dto';
export declare class CertificatesController {
    private certificatesService;
    constructor(certificatesService: CertificatesService);
    createCertificate(createCertificateDto: CreateCertificateDto): Promise<{
        success: boolean;
        message: string;
        data: import("./certificates.service").Certificate;
    }>;
    getCertificates(page: number, limit: number, recipientId?: string, certificateType?: CertificateType, status?: CertificateStatus): Promise<{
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
    getCertificateById(certificateId: string): Promise<{
        success: boolean;
        data: import("./certificates.service").Certificate;
    }>;
    getCertificateByNumber(certificateNumber: string): Promise<{
        success: boolean;
        data: import("./certificates.service").Certificate;
    }>;
    verifyCertificate(verifyCertificateDto: VerifyCertificateDto, req: any): Promise<{
        success: boolean;
        data: import("./certificates.service").CertificateVerification;
    }>;
    updateCertificateStatus(certificateId: string, updateCertificateStatusDto: UpdateCertificateStatusDto): Promise<{
        success: boolean;
        message: string;
        data: import("./certificates.service").Certificate;
    }>;
    getCertificateTemplates(certificateType?: CertificateType): Promise<{
        success: boolean;
        data: import("./certificates.service").CertificateTemplate[];
    }>;
    getCertificateStats(recipientId?: string): Promise<{
        success: boolean;
        data: {
            totalCertificates: any;
            activeCertificates: any;
            expiredCertificates: any;
            revokedCertificates: any;
        };
    }>;
}
