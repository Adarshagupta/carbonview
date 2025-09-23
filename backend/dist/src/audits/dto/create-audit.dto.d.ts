export declare enum AuditType {
    PROJECT_VALIDATION = "PROJECT_VALIDATION",
    EMISSIONS_VERIFICATION = "EMISSIONS_VERIFICATION",
    RETIREMENT_REVIEW = "RETIREMENT_REVIEW",
    TOKENIZATION_AUDIT = "TOKENIZATION_AUDIT",
    COMPLIANCE_AUDIT = "COMPLIANCE_AUDIT",
    FINANCIAL_AUDIT = "FINANCIAL_AUDIT"
}
export declare enum AuditPriority {
    LOW = "LOW",
    MEDIUM = "MEDIUM",
    HIGH = "HIGH",
    URGENT = "URGENT"
}
declare class AuditCriteriaDto {
    criterion: string;
    description: string;
    weight: number;
    required: boolean;
}
export declare class CreateAuditDto {
    auditType: AuditType;
    entityId: string;
    entityType: string;
    title: string;
    description?: string;
    priority: AuditPriority;
    requestedCompletionDate: string;
    auditCriteria: AuditCriteriaDto[];
    specialInstructions?: string;
    metadata?: any;
}
export {};
