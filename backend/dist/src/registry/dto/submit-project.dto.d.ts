import { ProjectType, RegistryType } from '../../types';
declare class LocationDto {
    country: string;
    state: string;
    coordinates: {
        lat: number;
        lng: number;
    };
}
export declare class SubmitProjectDto {
    projectName: string;
    projectType: ProjectType;
    registryType: RegistryType;
    registryProjectId: string;
    totalCreditsIssued: number;
    vintageYear: number;
    issuanceDate: string;
    methodology?: string;
    projectDescription?: string;
    location: LocationDto;
    documentNames: string[];
}
export {};
