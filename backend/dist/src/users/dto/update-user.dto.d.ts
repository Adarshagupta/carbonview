import { VerificationStatus, VerificationLevel } from '../../types';
export declare class UpdateUserDto {
    walletAddress?: string;
    verificationStatus?: VerificationStatus;
    verificationLevel?: VerificationLevel;
    companyDetails?: any;
    registryCredentials?: any;
    verificationData?: any;
}
