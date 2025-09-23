export declare enum AuditDecision {
    APPROVED = "APPROVED",
    APPROVED_WITH_CONDITIONS = "APPROVED_WITH_CONDITIONS",
    REJECTED = "REJECTED",
    REQUIRES_CORRECTIONS = "REQUIRES_CORRECTIONS",
    ESCALATED = "ESCALATED"
}
export declare enum FindingSeverity {
    CRITICAL = "CRITICAL",
    HIGH = "HIGH",
    MEDIUM = "MEDIUM",
    LOW = "LOW",
    INFORMATIONAL = "INFORMATIONAL"
}
declare class AuditFindingDto {
    title: string;
    description: string;
    severity: FindingSeverity;
    relatedCriterion: string;
    evidence?: string;
    recommendedAction?: string;
    correctionDueDate?: string;
}
declare class AuditCriterionResultDto {
    criterion: string;
    passed: boolean;
    score: number;
    comments?: string;
}
export declare class SubmitAuditFindingsDto {
    decision: AuditDecision;
    overallScore: number;
    executiveSummary: string;
    findings: AuditFindingDto[];
    criterionResults: AuditCriterionResultDto[];
    approvalConditions?: string[];
    requiredCorrections?: string[];
    recommendations?: string[];
    additionalNotes?: string;
    supportingDocuments?: string[];
}
export {};
