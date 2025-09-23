export declare enum CertificateType {
    PROJECT_VALIDATION = "PROJECT_VALIDATION",
    CREDIT_ISSUANCE = "CREDIT_ISSUANCE",
    TOKENIZATION = "TOKENIZATION",
    RETIREMENT = "RETIREMENT",
    EMISSIONS_VERIFICATION = "EMISSIONS_VERIFICATION",
    COMPLIANCE = "COMPLIANCE",
    AUDIT_COMPLETION = "AUDIT_COMPLETION"
}
export declare enum CertificateStatus {
    DRAFT = "DRAFT",
    ISSUED = "ISSUED",
    VERIFIED = "VERIFIED",
    REVOKED = "REVOKED",
    EXPIRED = "EXPIRED"
}
declare class CertificateDataDto {
    field: string;
    value: any;
    label: string;
    verified?: boolean;
}
export declare class CreateCertificateDto {
    certificateType: CertificateType;
    title: string;
    entityId: string;
    entityType: string;
    recipientId: string;
    recipientName: string;
    creditsAmount: number;
    validityPeriodDays: number;
    certificateData: CertificateDataDto[];
    registryReference?: string;
    blockchainTxHash?: string;
    issuingAuthority: string;
    authorizedSignatory: string;
    metadata?: any;
}
export {};
