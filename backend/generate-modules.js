const fs = require('fs');
const path = require('path');

// Create the registry module files
function createRegistryModule() {
  const registryPath = path.join(__dirname, 'src', 'registry');
  const dtoPath = path.join(registryPath, 'dto');
  
  // Create dto directory if it doesn't exist
  if (!fs.existsSync(dtoPath)) {
    fs.mkdirSync(dtoPath, { recursive: true });
  }

  // Create submit-project.dto.ts
  const submitProjectDto = `import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsNumber, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ProjectType, RegistryType } from '@prisma/client';

class LocationDto {
  @ApiProperty({ description: 'Country', example: 'India' })
  @IsString()
  country: string;

  @ApiProperty({ description: 'State/Province', example: 'Maharashtra' })
  @IsString()
  state: string;

  @ApiProperty({ description: 'Coordinates', example: { lat: 19.0760, lng: 72.8777 } })
  coordinates: { lat: number; lng: number };
}

export class SubmitProjectDto {
  @ApiProperty({ description: 'Project name', example: 'Solar Farm Maharashtra' })
  @IsString()
  projectName: string;

  @ApiProperty({ description: 'Project type', enum: ProjectType })
  @IsEnum(ProjectType)
  projectType: ProjectType;

  @ApiProperty({ description: 'Registry type', enum: RegistryType })
  @IsEnum(RegistryType)
  registryType: RegistryType;

  @ApiProperty({ description: 'Registry project ID', example: 'VCS-001-2024' })
  @IsString()
  registryProjectId: string;

  @ApiProperty({ description: 'Total credits issued', example: 150000 })
  @IsNumber()
  totalCreditsIssued: number;

  @ApiProperty({ description: 'Vintage year', example: 2024 })
  @IsNumber()
  vintageYear: number;

  @ApiProperty({ description: 'Issuance date', example: '2024-01-15' })
  @IsString()
  issuanceDate: string;

  @ApiProperty({ description: 'Methodology', required: false })
  @IsOptional()
  @IsString()
  methodology?: string;

  @ApiProperty({ description: 'Project description', required: false })
  @IsOptional()
  @IsString()
  projectDescription?: string;

  @ApiProperty({ description: 'Location details', type: LocationDto })
  @ValidateNested()
  @Type(() => LocationDto)
  location: LocationDto;

  @ApiProperty({ description: 'Document file names', type: [String] })
  @IsArray()
  @IsString({ each: true })
  documentNames: string[];
}`;

  fs.writeFileSync(path.join(dtoPath, 'submit-project.dto.ts'), submitProjectDto);
  console.log('Created: registry/dto/submit-project.dto.ts');

  // Create registry.service.ts
  const registryService = `import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { SubmitProjectDto } from './dto/submit-project.dto';
import { ValidationStatus, DocumentVerificationStatus } from '@prisma/client';

@Injectable()
export class RegistryService {
  constructor(
    private prisma: PrismaService,
    private storageService: StorageService,
  ) {}

  async submitProject(
    userId: string,
    submitProjectDto: SubmitProjectDto,
    files: Express.Multer.File[],
  ) {
    // Check if project already exists
    const existingProject = await this.prisma.registryProject.findUnique({
      where: {
        registryType_registryProjectId: {
          registryType: submitProjectDto.registryType,
          registryProjectId: submitProjectDto.registryProjectId,
        },
      },
    });

    if (existingProject) {
      throw new BadRequestException('Project with this registry ID already exists');
    }

    // Create project
    const project = await this.prisma.registryProject.create({
      data: {
        developerId: userId,
        projectName: submitProjectDto.projectName,
        projectType: submitProjectDto.projectType,
        registryType: submitProjectDto.registryType,
        registryProjectId: submitProjectDto.registryProjectId,
        totalCreditsIssued: submitProjectDto.totalCreditsIssued,
        creditsAvailableForTokenization: submitProjectDto.totalCreditsIssued,
        vintageYear: submitProjectDto.vintageYear,
        issuanceDate: new Date(submitProjectDto.issuanceDate),
        methodology: submitProjectDto.methodology,
        projectDescription: submitProjectDto.projectDescription,
        location: submitProjectDto.location,
        validationStatus: ValidationStatus.PENDING,
      },
    });

    // Upload documents to IPFS
    const documentUploads = await Promise.all(
      files.map(async (file, index) => {
        const { hash, url } = await this.storageService.uploadFile(file, {
          projectId: project.id,
          documentType: 'PROJECT_DOCUMENT',
        });

        return this.prisma.registryDocument.create({
          data: {
            projectId: project.id,
            documentType: 'ISSUANCE_CERTIFICATE',
            documentName: submitProjectDto.documentNames[index] || file.originalname,
            documentHash: hash,
            validationStatus: DocumentVerificationStatus.PENDING,
          },
        });
      }),
    );

    return {
      project,
      documents: documentUploads,
    };
  }

  async getProjects(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [projects, total] = await Promise.all([
      this.prisma.registryProject.findMany({
        where: { developerId: userId },
        include: {
          registryDocuments: true,
          tokenizedCredits: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.registryProject.count({ where: { developerId: userId } }),
    ]);

    return {
      projects,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit,
      },
    };
  }

  async validateProject(projectId: string, status: ValidationStatus, notes?: string) {
    const project = await this.prisma.registryProject.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return this.prisma.registryProject.update({
      where: { id: projectId },
      data: {
        validationStatus: status,
        validationNotes: notes,
      },
    });
  }

  async getAllProjects(page = 1, limit = 10, filters?: any) {
    const skip = (page - 1) * limit;
    
    const where = {
      ...(filters?.validationStatus && { validationStatus: filters.validationStatus }),
      ...(filters?.projectType && { projectType: filters.projectType }),
      ...(filters?.registryType && { registryType: filters.registryType }),
    };

    const [projects, total] = await Promise.all([
      this.prisma.registryProject.findMany({
        where,
        include: {
          developer: {
            select: {
              id: true,
              email: true,
              companyDetails: true,
            },
          },
          registryDocuments: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.registryProject.count({ where }),
    ]);

    return {
      projects,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit,
      },
    };
  }
}`;

  fs.writeFileSync(path.join(registryPath, 'registry.service.ts'), registryService);
  console.log('Created: registry/registry.service.ts');

  // Create registry.controller.ts
  const registryController = `import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  ParseIntPipe,
  DefaultValuePipe,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { FilesInterceptor } from '@nestjs/platform-express';
import { UserRole, ValidationStatus, ProjectType, RegistryType } from '@prisma/client';

import { RegistryService } from './registry.service';
import { SubmitProjectDto } from './dto/submit-project.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Registry')
@Controller('registry')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class RegistryController {
  constructor(private registryService: RegistryService) {}

  @Post('submit-project')
  @UseGuards(RolesGuard)
  @Roles(UserRole.PROJECT_DEVELOPER)
  @UseInterceptors(FilesInterceptor('documents', 10))
  @ApiOperation({
    summary: 'Submit registry project',
    description: 'Submit a new project with registry documents for validation',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Project submitted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Project submitted successfully' },
        data: {
          type: 'object',
          properties: {
            project: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                projectName: { type: 'string' },
                projectType: { type: 'string' },
                registryType: { type: 'string' },
                registryProjectId: { type: 'string' },
                totalCreditsIssued: { type: 'number' },
                validationStatus: { type: 'string' },
              },
            },
            documents: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  documentName: { type: 'string' },
                  documentHash: { type: 'string' },
                  validationStatus: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Project already exists or invalid data',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async submitProject(
    @CurrentUser() user: any,
    @Body() submitProjectDto: SubmitProjectDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    const result = await this.registryService.submitProject(
      user.id,
      submitProjectDto,
      files,
    );

    return {
      success: true,
      message: 'Project submitted successfully',
      data: result,
    };
  }

  @Get('projects')
  @UseGuards(RolesGuard)
  @Roles(UserRole.PROJECT_DEVELOPER, UserRole.PLATFORM_ADMIN)
  @ApiOperation({
    summary: 'Get user projects',
    description: 'Retrieve projects submitted by the current user',
  })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Projects retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            projects: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  projectName: { type: 'string' },
                  projectType: { type: 'string' },
                  registryType: { type: 'string' },
                  totalCreditsIssued: { type: 'number' },
                  validationStatus: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                },
              },
            },
            pagination: {
              type: 'object',
              properties: {
                currentPage: { type: 'number' },
                totalPages: { type: 'number' },
                totalItems: { type: 'number' },
                itemsPerPage: { type: 'number' },
              },
            },
          },
        },
      },
    },
  })
  async getProjects(
    @CurrentUser() user: any,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const result = await this.registryService.getProjects(user.id, page, limit);

    return {
      success: true,
      data: result,
    };
  }

  @Get('all-projects')
  @UseGuards(RolesGuard)
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.VERIFICATION_OFFICER)
  @ApiOperation({
    summary: 'Get all projects',
    description: 'Retrieve all projects with filtering options (Admin only)',
  })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'validationStatus', required: false, enum: ValidationStatus })
  @ApiQuery({ name: 'projectType', required: false, enum: ProjectType })
  @ApiQuery({ name: 'registryType', required: false, enum: RegistryType })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'All projects retrieved successfully',
  })
  async getAllProjects(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('validationStatus') validationStatus?: ValidationStatus,
    @Query('projectType') projectType?: ProjectType,
    @Query('registryType') registryType?: RegistryType,
  ) {
    const result = await this.registryService.getAllProjects(page, limit, {
      validationStatus,
      projectType,
      registryType,
    });

    return {
      success: true,
      data: result,
    };
  }

  @Put('projects/:id/validate')
  @UseGuards(RolesGuard)
  @Roles(UserRole.PLATFORM_ADMIN, UserRole.VERIFICATION_OFFICER)
  @ApiOperation({
    summary: 'Validate project',
    description: 'Validate or reject a submitted project',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Project validation updated',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Project validation updated' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            validationStatus: { type: 'string' },
            validationNotes: { type: 'string' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Project not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async validateProject(
    @Param('id') id: string,
    @Body() body: { status: ValidationStatus; notes?: string },
  ) {
    const result = await this.registryService.validateProject(
      id,
      body.status,
      body.notes,
    );

    return {
      success: true,
      message: 'Project validation updated',
      data: result,
    };
  }
}`;

  fs.writeFileSync(path.join(registryPath, 'registry.controller.ts'), registryController);
  console.log('Created: registry/registry.controller.ts');
}

// Execute
console.log('🚀 Generating registry module...');
createRegistryModule();
console.log('✅ Registry module generated successfully!');