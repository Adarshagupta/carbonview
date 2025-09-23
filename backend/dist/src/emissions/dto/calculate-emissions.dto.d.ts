import { ActivityType, EmissionScope } from './create-emissions-report.dto';
export declare class CalculateEmissionsDto {
    activityType: ActivityType;
    scope: EmissionScope;
    quantity: number;
    unit: string;
    country: string;
    fuelType?: string;
    vehicleType?: string;
    distance?: number;
}
