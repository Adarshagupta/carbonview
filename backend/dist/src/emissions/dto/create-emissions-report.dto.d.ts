export declare enum EmissionScope {
    SCOPE_1 = "SCOPE_1",
    SCOPE_2 = "SCOPE_2",
    SCOPE_3 = "SCOPE_3"
}
export declare enum ActivityType {
    ELECTRICITY_CONSUMPTION = "ELECTRICITY_CONSUMPTION",
    FUEL_COMBUSTION = "FUEL_COMBUSTION",
    TRANSPORTATION = "TRANSPORTATION",
    INDUSTRIAL_PROCESSES = "INDUSTRIAL_PROCESSES",
    WASTE_MANAGEMENT = "WASTE_MANAGEMENT",
    BUSINESS_TRAVEL = "BUSINESS_TRAVEL",
    EMPLOYEE_COMMUTING = "EMPLOYEE_COMMUTING",
    SUPPLY_CHAIN = "SUPPLY_CHAIN"
}
declare class ActivityDataDto {
    activityType: ActivityType;
    scope: EmissionScope;
    quantity: number;
    unit: string;
    emissionFactor: number;
    emissionFactorUnit: string;
    calculatedEmissions: number;
    notes?: string;
}
export declare class CreateEmissionsReportDto {
    reportingPeriodStart: string;
    reportingPeriodEnd: string;
    scope1Emissions: number;
    scope2Emissions: number;
    scope3Emissions?: number;
    totalEmissions: number;
    calculationMethodology: string;
    activityData: ActivityDataDto[];
    supportingDocuments: string[];
    metadata?: any;
}
export {};
