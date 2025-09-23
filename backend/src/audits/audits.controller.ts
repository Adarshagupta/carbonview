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
  ApiQuery,
  ApiParam,
  ApiBody,
  ApiConsumes,
} from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';

import { AuditsService } from './audits.service';
import { CreateAuditDto, AuditType, AuditPriority } from './dto/create-audit.dto';
import { SubmitAuditFindingsDto, AuditDecision } from './dto/submit-audit-findings.dto';

@ApiTags('Audits')
@Controller('audits')
export class AuditsController {
  constructor(private auditsService: AuditsService) {}

  @Post()
  @ApiOperation({
    summary: 'Create audit request',
    description: 'Create a new audit request for project validation, emissions verification, etc.',
  })
  @ApiBody({
    description: 'Audit request details',
    schema: {
      type: 'object',
      properties: {
        auditType: { 
          type: 'string', 
          enum: Object.values(AuditType),
          example: 'PROJECT_VALIDATION' 
        },
        entityId: { type: 'string', example: 'proj_abc123' },
        entityType: { type: 'string', example: 'PROJECT' },
        title: { type: 'string', example: 'Solar Farm Project Validation' },
        description: { type: 'string', example: 'Comprehensive validation of solar farm project documentation and methodology' },
        priority: { 
          type: 'string', 
          enum: Object.values(AuditPriority),
          example: 'HIGH' 
        },
        requestedCompletionDate: { type: 'string', format: 'date', example: '2024-12-31' },
        auditCriteria: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              criterion: { type: 'string', example: 'Document Completeness' },
              description: { type: 'string', example: 'All required documents are present and valid' },
              weight: { type: 'number', example: 8 },
              required: { type: 'boolean', example: true },
            },
          },
        },
        specialInstructions: { type: 'string', example: 'Please pay special attention to emission calculations' },
        metadata: { type: 'object' },
      },
      required: ['auditType', 'entityId', 'entityType', 'title', 'priority', 'requestedCompletionDate', 'auditCriteria'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Audit request created successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Audit request created successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            auditType: { type: 'string' },
            entityId: { type: 'string' },
            title: { type: 'string' },
            priority: { type: 'string' },
            status: { type: 'string', example: 'PENDING' },
            requestedCompletionDate: { type: 'string', format: 'date-time' },
            createdDate: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async createAudit(@Body() createAuditDto: CreateAuditDto) {
    const result = await this.auditsService.createAudit('mock-requester-id', createAuditDto);

    return {
      success: true,
      message: 'Audit request created successfully',
      data: result,
    };
  }

  @Get()
  @ApiOperation({
    summary: 'Get audits',
    description: 'Retrieve audits with optional filtering by auditor, status, type, and priority',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'assignedTo', required: false, type: String, description: 'Filter by assigned auditor ID' })
  @ApiQuery({ name: 'status', required: false, type: String, enum: ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] })
  @ApiQuery({ name: 'auditType', required: false, enum: AuditType, description: 'Filter by audit type' })
  @ApiQuery({ name: 'priority', required: false, enum: AuditPriority, description: 'Filter by priority' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Audits retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            audits: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  auditType: { type: 'string' },
                  entityId: { type: 'string' },
                  entityType: { type: 'string' },
                  title: { type: 'string' },
                  priority: { type: 'string' },
                  status: { type: 'string' },
                  assignedTo: { type: 'string' },
                  requestedCompletionDate: { type: 'string', format: 'date-time' },
                  createdDate: { type: 'string', format: 'date-time' },
                },
              },
            },
            pagination: { type: 'object' },
          },
        },
      },
    },
  })
  async getAudits(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('assignedTo') assignedTo?: string,
    @Query('status') status?: string,
    @Query('auditType') auditType?: AuditType,
    @Query('priority') priority?: AuditPriority,
  ) {
    const result = await this.auditsService.getAudits(
      assignedTo,
      status,
      auditType,
      priority,
      page,
      limit,
    );

    return {
      success: true,
      data: result,
    };
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Get audit statistics',
    description: 'Retrieve comprehensive audit statistics and metrics',
  })
  @ApiQuery({ name: 'auditorId', required: false, type: String, description: 'Filter by auditor ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Audit statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            totalAudits: { type: 'number', example: 150 },
            pendingAudits: { type: 'number', example: 25 },
            assignedAudits: { type: 'number', example: 15 },
            inProgressAudits: { type: 'number', example: 20 },
            completedAudits: { type: 'number', example: 85 },
            cancelledAudits: { type: 'number', example: 5 },
            avgCompletionTime: { type: 'number', example: 7.5 },
            auditTypeBreakdown: { type: 'object' },
            priorityBreakdown: { type: 'object' },
            decisionBreakdown: { type: 'object' },
          },
        },
      },
    },
  })
  async getAuditStats(@Query('auditorId') auditorId?: string) {
    try {
      const result = await this.auditsService.getAuditStats(auditorId);

      return {
        success: true,
        data: result,
      };
    } catch (error) {
      console.error('Error in getAuditStats controller:', error);
      return {
        success: false,
        error: error.message,
        data: {
          totalAudits: 0,
          pendingAudits: 0,
          inProgressAudits: 0,
          completedAudits: 0,
          totalRetirementVerifications: 0,
          pendingRetirementVerifications: 0,
          verifiedRetirements: 0,
          averageAuditTime: 0,
        },
      };
    }
  }

  @Get(':auditId')
  @ApiOperation({
    summary: 'Get audit details',
    description: 'Retrieve detailed information about a specific audit',
  })
  @ApiParam({ name: 'auditId', description: 'Audit ID', example: 'aud_abc123' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Audit details retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            auditType: { type: 'string' },
            entityId: { type: 'string' },
            entityType: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            priority: { type: 'string' },
            status: { type: 'string' },
            requestedBy: { type: 'string' },
            assignedTo: { type: 'string' },
            requestedCompletionDate: { type: 'string', format: 'date-time' },
            actualCompletionDate: { type: 'string', format: 'date-time' },
            auditCriteria: { type: 'array' },
            specialInstructions: { type: 'string' },
            createdDate: { type: 'string', format: 'date-time' },
            lastUpdated: { type: 'string', format: 'date-time' },
            metadata: { type: 'object' },
          },
        },
      },
    },
  })
  async getAuditById(@Param('auditId') auditId: string) {
    const result = await this.auditsService.getAuditById(auditId);

    return {
      success: true,
      data: result,
    };
  }

  @Put(':auditId/assign')
  @ApiOperation({
    summary: 'Assign auditor to audit (Admin only)',
    description: 'Assign a specific auditor to perform the audit',
  })
  @ApiParam({ name: 'auditId', description: 'Audit ID', example: 'aud_abc123' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        auditorId: { type: 'string', example: 'auditor-uuid' },
        expectedCompletionDate: { type: 'string', format: 'date', example: '2024-12-31' },
        workloadHours: { type: 'number', example: 40 },
        specialNotes: { type: 'string', example: 'Urgent audit - please prioritize' },
      },
      required: ['auditorId', 'expectedCompletionDate'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Auditor assigned successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Auditor assigned successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            auditId: { type: 'string' },
            auditorId: { type: 'string' },
            assignedDate: { type: 'string', format: 'date-time' },
            expectedCompletionDate: { type: 'string', format: 'date-time' },
            status: { type: 'string', example: 'ASSIGNED' },
          },
        },
      },
    },
  })
  async assignAuditor(
    @Param('auditId') auditId: string,
    @Body() body: {
      auditorId: string;
      expectedCompletionDate: string;
      workloadHours?: number;
      specialNotes?: string;
    },
  ) {
    const result = await this.auditsService.assignAuditor(
      auditId,
      body.auditorId,
      'mock-admin-id',
      new Date(body.expectedCompletionDate),
      body.workloadHours,
      body.specialNotes,
    );

    return {
      success: true,
      message: 'Auditor assigned successfully',
      data: result,
    };
  }

  @Put(':auditId/accept')
  @ApiOperation({
    summary: 'Accept audit assignment (Auditor only)',
    description: 'Accept an assigned audit and start the audit process',
  })
  @ApiParam({ name: 'auditId', description: 'Audit ID', example: 'aud_abc123' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Audit assignment accepted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Audit assignment accepted successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            auditId: { type: 'string' },
            auditorId: { type: 'string' },
            status: { type: 'string', example: 'ACCEPTED' },
            acceptedDate: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async acceptAuditAssignment(@Param('auditId') auditId: string) {
    const result = await this.auditsService.acceptAuditAssignment('mock-auditor-id', auditId);

    return {
      success: true,
      message: 'Audit assignment accepted successfully',
      data: result,
    };
  }

  @Post(':auditId/findings')
  @UseInterceptors(FilesInterceptor('supportingDocuments', 10))
  @ApiOperation({
    summary: 'Submit audit findings (Auditor only)',
    description: 'Submit comprehensive audit findings with decision and supporting evidence',
  })
  @ApiParam({ name: 'auditId', description: 'Audit ID', example: 'aud_abc123' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Audit findings and supporting documents',
    schema: {
      type: 'object',
      properties: {
        decision: { 
          type: 'string', 
          enum: Object.values(AuditDecision),
          example: 'APPROVED' 
        },
        overallScore: { type: 'number', example: 85.5 },
        executiveSummary: { 
          type: 'string', 
          example: 'Project meets all major requirements with minor documentation gaps' 
        },
        findings: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string', example: 'Missing Verification Document' },
              description: { type: 'string' },
              severity: { type: 'string', enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFORMATIONAL'] },
              relatedCriterion: { type: 'string' },
              evidence: { type: 'string' },
              recommendedAction: { type: 'string' },
              correctionDueDate: { type: 'string', format: 'date' },
            },
          },
        },
        criterionResults: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              criterion: { type: 'string' },
              passed: { type: 'boolean' },
              score: { type: 'number' },
              comments: { type: 'string' },
            },
          },
        },
        approvalConditions: { type: 'array', items: { type: 'string' } },
        requiredCorrections: { type: 'array', items: { type: 'string' } },
        recommendations: { type: 'array', items: { type: 'string' } },
        additionalNotes: { type: 'string' },
        supportingDocuments: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: 'Supporting evidence files',
        },
      },
      required: ['decision', 'overallScore', 'executiveSummary', 'findings', 'criterionResults'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Audit findings submitted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Audit findings submitted successfully' },
        data: {
          type: 'object',
          properties: {
            auditId: { type: 'string' },
            auditorId: { type: 'string' },
            decision: { type: 'string', example: 'APPROVED' },
            overallScore: { type: 'number', example: 85.5 },
            submissionDate: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async submitAuditFindings(
    @Param('auditId') auditId: string,
    @Body() submitAuditFindingsDto: SubmitAuditFindingsDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    const result = await this.auditsService.submitAuditFindings(
      'mock-auditor-id',
      auditId,
      submitAuditFindingsDto,
    );

    return {
      success: true,
      message: 'Audit findings submitted successfully',
      data: result,
    };
  }

  @Get(':auditId/findings')
  @ApiOperation({
    summary: 'Get audit findings',
    description: 'Retrieve detailed audit findings and results',
  })
  @ApiParam({ name: 'auditId', description: 'Audit ID', example: 'aud_abc123' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Audit findings retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            auditId: { type: 'string' },
            auditorId: { type: 'string' },
            decision: { type: 'string' },
            overallScore: { type: 'number' },
            executiveSummary: { type: 'string' },
            findings: { type: 'array' },
            criterionResults: { type: 'array' },
            approvalConditions: { type: 'array', items: { type: 'string' } },
            requiredCorrections: { type: 'array', items: { type: 'string' } },
            recommendations: { type: 'array', items: { type: 'string' } },
            additionalNotes: { type: 'string' },
            supportingDocuments: { type: 'array', items: { type: 'string' } },
            submissionDate: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async getAuditFindings(@Param('auditId') auditId: string) {
    const result = await this.auditsService.getAuditFindings(auditId);

    return {
      success: true,
      data: result,
    };
  }

  @Get('entity/:entityId/history')
  @ApiOperation({
    summary: 'Get audit history for entity',
    description: 'Retrieve complete audit history for a specific entity (project, report, etc.)',
  })
  @ApiParam({ name: 'entityId', description: 'Entity ID', example: 'proj_abc123' })
  @ApiQuery({ name: 'entityType', required: false, type: String, description: 'Filter by entity type' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Audit history retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              auditType: { type: 'string' },
              title: { type: 'string' },
              status: { type: 'string' },
              assignedTo: { type: 'string' },
              createdDate: { type: 'string', format: 'date-time' },
              actualCompletionDate: { type: 'string', format: 'date-time' },
              findings: { type: 'object', nullable: true },
            },
          },
        },
      },
    },
  })
  async getAuditHistory(
    @Param('entityId') entityId: string,
    @Query('entityType') entityType?: string,
  ) {
    const result = await this.auditsService.getAuditHistory(entityId, entityType);

    return {
      success: true,
      data: result,
    };
  }

  @Put(':auditId/cancel')
  @ApiOperation({
    summary: 'Cancel audit (Admin only)',
    description: 'Cancel an audit request with reason',
  })
  @ApiParam({ name: 'auditId', description: 'Audit ID', example: 'aud_abc123' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        reason: { type: 'string', example: 'Project cancelled by client' },
      },
      required: ['reason'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Audit cancelled successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Audit cancelled successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            status: { type: 'string', example: 'CANCELLED' },
            lastUpdated: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async cancelAudit(
    @Param('auditId') auditId: string,
    @Body() body: { reason: string },
  ) {
    const result = await this.auditsService.cancelAudit(auditId, body.reason);

    return {
      success: true,
      message: 'Audit cancelled successfully',
      data: result,
    };
  }
}
