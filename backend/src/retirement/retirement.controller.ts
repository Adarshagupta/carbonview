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

import { RetirementService } from './retirement.service';
import { RequestRetirementDto } from './dto/request-retirement.dto';

@ApiTags('Retirement')
@Controller('retirement')
export class RetirementController {
  constructor(private retirementService: RetirementService) {}

  @Post('request')
  @UseInterceptors(FilesInterceptor('supportingDocuments', 10))
  @ApiOperation({
    summary: 'Request credit retirement',
    description: 'Submit a request to retire carbon credits with supporting documentation',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Retirement request details and supporting documents',
    schema: {
      type: 'object',
      properties: {
        tokenizedCreditId: { type: 'string', example: 'tkn_xyz789' },
        creditsToRetire: { type: 'number', example: 1000 },
        emissionsReportId: { type: 'string', example: 'emi_abc123' },
        retirementReason: { 
          type: 'string', 
          example: 'Offsetting company emissions for Q4 2024' 
        },
        retirementJustification: { 
          type: 'string', 
          example: 'Retiring credits to offset 1000 tCO2e of Scope 1 and 2 emissions from our manufacturing operations' 
        },
        supportingDocuments: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: 'Supporting documents (PDF, Excel, etc.)',
        },
        metadata: { type: 'object' },
      },
      required: ['tokenizedCreditId', 'creditsToRetire', 'retirementReason'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Retirement request submitted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Retirement request submitted successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            companyId: { type: 'string' },
            tokenizedCreditId: { type: 'string' },
            creditsToRetire: { type: 'number' },
            retirementReason: { type: 'string' },
            status: { type: 'string', example: 'SUBMITTED' },
            requestDate: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async requestRetirement(
    @Body() requestRetirementDto: RequestRetirementDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    const result = await this.retirementService.requestRetirement(
      'mock-company-id',
      requestRetirementDto,
      files,
    );

    return {
      success: true,
      message: 'Retirement request submitted successfully',
      data: result,
    };
  }

  @Get('requests')
  @ApiOperation({
    summary: 'Get retirement requests',
    description: 'Retrieve retirement requests with optional company filtering',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'companyId', required: false, type: String, description: 'Filter by company ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Retirement requests retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            requests: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  companyId: { type: 'string' },
                  tokenizedCreditId: { type: 'string' },
                  creditsToRetire: { type: 'number' },
                  retirementReason: { type: 'string' },
                  status: { type: 'string' },
                  auditorId: { type: 'string' },
                  requestDate: { type: 'string', format: 'date-time' },
                  approvalDate: { type: 'string', format: 'date-time' },
                  blockchainBurnTxHash: { type: 'string' },
                  certificateId: { type: 'string' },
                },
              },
            },
            pagination: { type: 'object' },
          },
        },
      },
    },
  })
  async getRetirementRequests(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('companyId') companyId?: string,
  ) {
    const result = await this.retirementService.getRetirementRequests(companyId, undefined, page, limit);

    return {
      success: true,
      data: result,
    };
  }

  @Get('requests/:requestId')
  @ApiOperation({
    summary: 'Get retirement request details',
    description: 'Retrieve detailed information about a specific retirement request',
  })
  @ApiParam({ name: 'requestId', description: 'Request ID', example: 'ret_abc123' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Retirement request details retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            companyId: { type: 'string' },
            tokenizedCreditId: { type: 'string' },
            emissionsReportId: { type: 'string' },
            creditsToRetire: { type: 'number' },
            retirementReason: { type: 'string' },
            retirementJustification: { type: 'string' },
            supportingDocuments: { type: 'array', items: { type: 'string' } },
            status: { type: 'string' },
            auditorId: { type: 'string' },
            auditNotes: { type: 'string' },
            requestDate: { type: 'string', format: 'date-time' },
            approvalDate: { type: 'string', format: 'date-time' },
            blockchainBurnTxHash: { type: 'string' },
            certificateId: { type: 'string' },
            metadata: { type: 'object' },
          },
        },
      },
    },
  })
  async getRetirementRequestById(@Param('requestId') requestId: string) {
    const result = await this.retirementService.getRetirementRequestById(requestId);

    return {
      success: true,
      data: result,
    };
  }

  @Put('requests/:requestId/assign-auditor')
  @ApiOperation({
    summary: 'Assign auditor to retirement request (Admin only)',
    description: 'Assign an auditor to review a retirement request',
  })
  @ApiParam({ name: 'requestId', description: 'Request ID', example: 'ret_abc123' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        auditorId: { type: 'string', example: 'auditor-uuid' },
      },
      required: ['auditorId'],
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
            auditorId: { type: 'string' },
            status: { type: 'string', example: 'IN_REVIEW' },
          },
        },
      },
    },
  })
  async assignAuditor(
    @Param('requestId') requestId: string,
    @Body() body: { auditorId: string },
  ) {
    const result = await this.retirementService.assignAuditor(requestId, body.auditorId);

    return {
      success: true,
      message: 'Auditor assigned successfully',
      data: result,
    };
  }

  @Put('requests/:requestId/review')
  @ApiOperation({
    summary: 'Submit audit review (Auditor only)',
    description: 'Submit audit review decision for a retirement request',
  })
  @ApiParam({ name: 'requestId', description: 'Request ID', example: 'ret_abc123' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        decision: { 
          type: 'string', 
          enum: ['APPROVE', 'REJECT', 'REQUEST_CORRECTIONS'],
          example: 'APPROVE' 
        },
        auditNotes: { 
          type: 'string', 
          example: 'All documentation verified. Emissions calculations are accurate.' 
        },
        correctionsRequested: { 
          type: 'object',
          example: { missingDocuments: ['updated-emissions-report.pdf'] }
        },
      },
      required: ['decision'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Audit review submitted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Audit review submitted successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            status: { type: 'string', example: 'APPROVED' },
            auditNotes: { type: 'string' },
            approvalDate: { type: 'string', format: 'date-time' },
            blockchainBurnTxHash: { type: 'string' },
            certificateId: { type: 'string' },
          },
        },
      },
    },
  })
  async submitAuditReview(
    @Param('requestId') requestId: string,
    @Body() body: {
      decision: 'APPROVE' | 'REJECT';
      auditNotes?: string;
      correctionsRequested?: any;
    },
  ) {
    const result = await this.retirementService.submitAuditReview(
      requestId,
      'mock-auditor-id',
      body.decision,
      body.auditNotes,
    );

    return {
      success: true,
      message: 'Audit review submitted successfully',
      data: result,
    };
  }

  @Get('certificates')
  @ApiOperation({
    summary: 'Get retirement certificates',
    description: 'Retrieve retirement certificates with optional company filtering',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'companyId', required: false, type: String, description: 'Filter by company ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Retirement certificates retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            certificates: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  certificateNumber: { type: 'string', example: 'RET-1672531200-ABC12345' },
                  companyId: { type: 'string' },
                  creditsRetired: { type: 'number' },
                  companyEmissionsOffset: { type: 'number' },
                  blockchainBurnTxHash: { type: 'string' },
                  certificateIpfsHash: { type: 'string' },
                  issueDate: { type: 'string', format: 'date-time' },
                  retirementRequestId: { type: 'string' },
                },
              },
            },
            pagination: { type: 'object' },
          },
        },
      },
    },
  })
  async getRetirementCertificates(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('companyId') companyId?: string,
  ) {
    const result = await this.retirementService.getRetirementCertificates(companyId, page, limit);

    return {
      success: true,
      data: result,
    };
  }

  @Get('certificates/:certificateId')
  @ApiOperation({
    summary: 'Get retirement certificate details',
    description: 'Retrieve detailed information about a specific retirement certificate',
  })
  @ApiParam({ name: 'certificateId', description: 'Certificate ID', example: 'ret_cert123' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Retirement certificate details retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            certificateNumber: { type: 'string' },
            companyId: { type: 'string' },
            retirementRequestId: { type: 'string' },
            creditsRetired: { type: 'number' },
            companyEmissionsOffset: { type: 'number' },
            blockchainBurnTxHash: { type: 'string' },
            registryRetirementReference: { type: 'string' },
            certificateIpfsHash: { type: 'string' },
            issueDate: { type: 'string', format: 'date-time' },
            certificateData: { type: 'object' },
          },
        },
      },
    },
  })
  async getRetirementCertificateById(@Param('certificateId') certificateId: string) {
    const result = await this.retirementService.getRetirementCertificateById(certificateId);

    return {
      success: true,
      data: result,
    };
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Get retirement statistics',
    description: 'Retrieve comprehensive retirement statistics and trends',
  })
  @ApiQuery({ name: 'companyId', required: false, type: String, description: 'Filter by company ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Retirement statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            totalRequests: { type: 'number', example: 45 },
            completedRetirements: { type: 'number', example: 32 },
            pendingRequests: { type: 'number', example: 5 },
            inReviewRequests: { type: 'number', example: 3 },
            approvedRequests: { type: 'number', example: 2 },
            rejectedRequests: { type: 'number', example: 3 },
            totalCreditsRetired: { type: 'number', example: 125000 },
            totalEmissionsOffset: { type: 'number', example: 125000 },
            totalCertificates: { type: 'number', example: 32 },
            retirementTrend: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  month: { type: 'string', example: '2024-01' },
                  credits: { type: 'number', example: 12500 },
                },
              },
            },
          },
        },
      },
    },
  })
  async getRetirementStats(@Query('companyId') companyId?: string) {
    const result = await this.retirementService.getRetirementStats();

    return {
      success: true,
      data: result,
    };
  }
}

