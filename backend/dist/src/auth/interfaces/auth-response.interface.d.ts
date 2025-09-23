import { UserRole, VerificationStatus, VerificationLevel } from '../../types';
export interface UserResponse {
    id: string;
    email: string;
    role: UserRole;
    verificationStatus: VerificationStatus;
    verificationLevel: VerificationLevel;
    walletAddress?: string;
    createdAt: Date;
}
export interface AuthResponse {
    user: UserResponse;
    accessToken: string;
    refreshToken: string;
}
