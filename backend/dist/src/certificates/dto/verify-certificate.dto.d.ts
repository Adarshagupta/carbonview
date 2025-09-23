export declare class VerifyCertificateDto {
    certificateIdentifier: string;
    verificationContext?: string;
}
export declare class UpdateCertificateStatusDto {
    status: 'ISSUED' | 'VERIFIED' | 'REVOKED' | 'EXPIRED';
    reason?: string;
    updatedBy: string;
}
