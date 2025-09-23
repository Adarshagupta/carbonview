import { PrismaService } from '../prisma/prisma.service';
export declare class RegistryService {
    private prisma;
    constructor(prisma: PrismaService);
    submitProject(userId: string, submitProjectDto: any, files: Express.Multer.File[]): Promise<{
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
    }>;
    getProjects(userId: string, page?: number, limit?: number): Promise<{
        projects: any;
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: any;
            itemsPerPage: number;
        };
    }>;
    validateProject(projectId: string, status: any, notes?: string): Promise<{
        id: string;
        validationStatus: any;
        validationNotes: string;
        updatedAt: Date;
        message: string;
    }>;
    getAllProjects(page?: number, limit?: number, filters?: any): Promise<{
        projects: any[];
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: number;
            itemsPerPage: number;
        };
        message: string;
    }>;
    getProjectById(projectId: string): Promise<{
        id: string;
        projectName: string;
        projectType: string;
        registryType: string;
        validationStatus: string;
        message: string;
    }>;
    getProjectStats(): Promise<{
        totalProjects: number;
        pendingValidation: number;
        validatedProjects: number;
        rejectedProjects: number;
        projectsByType: {};
        projectsByRegistry: {};
        totalCreditsIssued: number;
        message: string;
    }>;
}
