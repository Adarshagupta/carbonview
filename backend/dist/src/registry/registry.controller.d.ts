import { ValidationStatus, ProjectType, RegistryType } from '../types';
import { RegistryService } from './registry.service';
import { SubmitProjectDto } from './dto/submit-project.dto';
export declare class RegistryController {
    private registryService;
    constructor(registryService: RegistryService);
    submitProject(user: any, submitProjectDto: SubmitProjectDto, files: Express.Multer.File[]): Promise<{
        success: boolean;
        message: string;
        data: {
            project: {
                id: string;
                developerId: string;
                projectName: any;
                projectType: any;
                registryType: any;
                registryProjectId: any;
                totalCreditsIssued: any;
                creditsAvailableForTokenization: any;
                vintageYear: any;
                validationStatus: string;
                createdAt: Date;
            };
            documents: {
                id: string;
                projectId: string;
                documentType: string;
                documentName: string;
                documentHash: string;
                validationStatus: string;
            }[];
            message: string;
        };
    }>;
    getProjects(user: any, page: number, limit: number): Promise<{
        success: boolean;
        data: {
            projects: any;
            pagination: {
                currentPage: number;
                totalPages: number;
                totalItems: any;
                itemsPerPage: number;
            };
        };
    }>;
    getAllProjects(page: number, limit: number, validationStatus?: ValidationStatus, projectType?: ProjectType, registryType?: RegistryType): Promise<{
        success: boolean;
        data: {
            projects: any[];
            pagination: {
                currentPage: number;
                totalPages: number;
                totalItems: number;
                itemsPerPage: number;
            };
            message: string;
        };
    }>;
    getProjectById(id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            projectName: string;
            projectType: string;
            registryType: string;
            validationStatus: string;
            message: string;
        };
    }>;
    getRegistryStats(): Promise<{
        success: boolean;
        data: {
            totalProjects: number;
            pendingValidation: number;
            validatedProjects: number;
            rejectedProjects: number;
            projectsByType: {};
            projectsByRegistry: {};
            totalCreditsIssued: number;
            message: string;
        };
    }>;
    validateProject(id: string, body: {
        status: ValidationStatus;
        notes?: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            validationStatus: any;
            validationNotes: string;
            updatedAt: Date;
            message: string;
        };
    }>;
}
