export declare class RequestRetirementDto {
    tokenizedCreditId: string;
    creditsToRetire: number;
    emissionsReportId?: string;
    retirementReason: string;
    retirementJustification?: string;
    supportingDocuments: string[];
    metadata?: any;
}
