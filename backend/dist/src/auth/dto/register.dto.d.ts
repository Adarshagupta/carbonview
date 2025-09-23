import { UserRole } from '../../types';
declare class CompanyDetailsDto {
    companyName?: string;
    businessType?: string;
    industry?: string;
    website?: string;
}
export declare class RegisterDto {
    email: string;
    password: string;
    role: UserRole;
    companyDetails?: CompanyDetailsDto;
}
export {};
