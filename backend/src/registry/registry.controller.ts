import {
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
  ApiParam,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { FilesInterceptor } from '@nestjs/platform-express';
import { UserRole, ValidationStatus, ProjectType, RegistryType } from '../types';

import { RegistryService } from './registry.service';
import { SubmitProjectDto } from './dto/submit-project.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Registry')
@Controller('registry')
// @UseGuards(AuthGuard('jwt'))
// @ApiBearerAuth()
export class RegistryController {
  constructor(private registryService: RegistryService) {}

  @Post('submit-project')
  // @UseGuards(RolesGuard)
  // @Roles(...)
  @UseInterceptors(FilesInterceptor('documents', 10))
  @ApiOperation({
    summary: 'Submit registry project',
    description: 'Submit a new project with registry documents for validation. Supports up to 10 document files.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Project details and supporting documents',
    schema: {
      type: 'object',
      properties: {
        projectName: { type: 'string', example: 'Solar Farm Maharashtra' },
        projectType: { type: 'string', enum: Object.values(ProjectType) },
        registryType: { type: 'string', enum: Object.values(RegistryType) },
        registryProjectId: { type: 'string', example: 'VCS-001-2024' },
        totalCreditsIssued: { type: 'number', example: 150000 },
        vintageYear: { type: 'number', example: 2024 },
        issuanceDate: { type: 'string', example: '2024-01-15' },
        methodology: { type: 'string' },
        projectDescription: { type: 'string' },
        location: {
          type: 'object',
          properties: {
            country: { type: 'string', example: 'India' },
            state: { type: 'string', example: 'Maharashtra' },
            coordinates: {
              type: 'object',
              properties: {
                lat: { type: 'number', example: 19.0760 },
                lng: { type: 'number', example: 72.8777 },
              },
            },
          },
        },
        documentNames: {
          type: 'array',
          items: { type: 'string' },
          example: ['VCS Certificate.pdf', 'Project Design Document.pdf'],
        },
        documents: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Supporting documents (PDF, DOC, DOCX, JPG, PNG)',
        },
      },
      required: [
        'projectName',
        'projectType',
        'registryType',
        'registryProjectId',
        'totalCreditsIssued',
        'vintageYear',
        'issuanceDate',
        'location',
        'documentNames',
      ],
    },
  })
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
                validationStatus: { type: 'string', example: 'PENDING' },
                createdAt: { type: 'string', format: 'date-time' },
              },
            },
            documents: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  documentName: { type: 'string' },
                  documentHash: { type: 'string', description: 'IPFS hash' },
                  validationStatus: { type: 'string', example: 'PENDING' },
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
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        error: {
          type: 'object',
          properties: {
            code: { type: 'string', example: 'PROJECT_EXISTS' },
            message: { type: 'string', example: 'Project with this registry ID already exists' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions - Only project developers can submit projects',
  })
  async submitProject(
    @CurrentUser() user: any,
    @Body() submitProjectDto: SubmitProjectDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    const result = await this.registryService.submitProject(
      user?.id || 'default-user',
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
  // @UseGuards(RolesGuard)
  // @Roles(...)
  @ApiOperation({
    summary: 'Get user projects',
    description: 'Retrieve projects submitted by the current user with pagination',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10, description: 'Items per page' })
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
                  registryProjectId: { type: 'string' },
                  totalCreditsIssued: { type: 'number' },
                  creditsAvailableForTokenization: { type: 'number' },
                  validationStatus: { type: 'string' },
                  validationNotes: { type: 'string', nullable: true },
                  createdAt: { type: 'string', format: 'date-time' },
                  registryDocuments: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        id: { type: 'string' },
                        documentName: { type: 'string' },
                        validationStatus: { type: 'string' },
                      },
                    },
                  },
                  tokenizedCredits: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        id: { type: 'string' },
                        tokenQuantity: { type: 'number' },
                        status: { type: 'string' },
                      },
                    },
                  },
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
    const result = await this.registryService.getProjects(user?.id || 'default-user', page, limit);

    return {
      success: true,
      data: result,
    };
  }

  @Get('all-projects')
  // @UseGuards(RolesGuard)
  // @Roles(...)
  @ApiOperation({
    summary: 'Get all projects',
    description: 'Retrieve all projects with filtering options (Admin/Verification Officer only)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'validationStatus', required: false, enum: ValidationStatus, description: 'Filter by validation status' })
  @ApiQuery({ name: 'projectType', required: false, enum: ProjectType, description: 'Filter by project type' })
  @ApiQuery({ name: 'registryType', required: false, enum: RegistryType, description: 'Filter by registry type' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'All projects retrieved successfully',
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
                  validationStatus: { type: 'string' },
                  developer: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      email: { type: 'string' },
                      companyDetails: { type: 'object' },
                    },
                  },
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
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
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

  @Get('projects/:id')
  @ApiOperation({
    summary: 'Get project details',
    description: 'Retrieve detailed information about a specific project',
  })
  @ApiParam({ name: 'id', description: 'Project ID', example: 'uuid' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Project details retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            projectName: { type: 'string' },
            projectType: { type: 'string' },
            registryType: { type: 'string' },
            registryProjectId: { type: 'string' },
            totalCreditsIssued: { type: 'number' },
            creditsAvailableForTokenization: { type: 'number' },
            vintageYear: { type: 'number' },
            issuanceDate: { type: 'string', format: 'date-time' },
            methodology: { type: 'string', nullable: true },
            projectDescription: { type: 'string', nullable: true },
            location: { type: 'object' },
            validationStatus: { type: 'string' },
            validationNotes: { type: 'string', nullable: true },
            developer: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                email: { type: 'string' },
                companyDetails: { type: 'object' },
              },
            },
            registryDocuments: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  documentType: { type: 'string' },
                  documentName: { type: 'string' },
                  documentHash: { type: 'string' },
                  validationStatus: { type: 'string' },
                  uploadDate: { type: 'string', format: 'date-time' },
                },
              },
            },
            tokenizedCredits: { type: 'array' },
            lifecycleEvents: { type: 'array' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Project not found',
  })
  async getProjectById(@Param('id') id: string) {
    const result = await this.registryService.getProjectById(id);

    return {
      success: true,
      data: result,
    };
  }

  @Get('stats')
  // @UseGuards(RolesGuard)
  // @Roles(...)
  @ApiOperation({
    summary: 'Get registry statistics',
    description: 'Retrieve comprehensive registry statistics (Admin/Verification Officer only)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Registry statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            totalProjects: { type: 'number', example: 250 },
            pendingValidation: { type: 'number', example: 15 },
            validatedProjects: { type: 'number', example: 220 },
            rejectedProjects: { type: 'number', example: 15 },
            projectsByType: {
              type: 'object',
              properties: {
                SOLAR: { type: 'number', example: 120 },
                WIND: { type: 'number', example: 80 },
                FOREST: { type: 'number', example: 30 },
                MANGROVE: { type: 'number', example: 20 },
              },
            },
            projectsByRegistry: {
              type: 'object',
              properties: {
                VERRA: { type: 'number', example: 180 },
                GOLD_STANDARD: { type: 'number', example: 50 },
                GOVERNMENT: { type: 'number', example: 20 },
              },
            },
            totalCreditsIssued: { type: 'number', example: 25000000 },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async getRegistryStats() {
    const stats = await this.registryService.getProjectStats();

    return {
      success: true,
      data: stats,
    };
  }

  @Put('projects/:id/validate')
  // @UseGuards(RolesGuard)
  // @Roles(...)
  @ApiOperation({
    summary: 'Validate project',
    description: 'Validate, reject, or request changes for a submitted project',
  })
  @ApiParam({ name: 'id', description: 'Project ID', example: 'uuid' })
  @ApiBody({
    description: 'Validation decision and notes',
    schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: Object.values(ValidationStatus),
          example: 'VALIDATED',
          description: 'Validation status decision',
        },
        notes: {
          type: 'string',
          example: 'All documents verified. Project meets registry standards.',
          description: 'Optional validation notes',
        },
      },
      required: ['status'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Project validation updated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Project validation updated' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            validationStatus: { type: 'string', example: 'VALIDATED' },
            validationNotes: { type: 'string', example: 'All documents verified.' },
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
}


