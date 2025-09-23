import { UserRole } from '../../types';
export declare class CreateUserDto {
    email: string;
    passwordHash: string;
    role: UserRole;
    companyDetails?: any;
}
