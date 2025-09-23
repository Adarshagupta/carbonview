import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
  HttpStatus,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';

import { CertificatesService } from './certificates.service';
import { CreateCertificateDto, CertificateType, CertificateStatus } from './dto/create-certificate.dto';
import { VerifyCertificateDto, UpdateCertificateStatusDto } from './dto/verify-certificate.dto';

@ApiTags('Certificates')
@Controller('certificates')
export class CertificatesController {
  constructor(private certificatesService: CertificatesService) {}

  @Post()
  @ApiOperation({
    summary: 'Create certificate',
    description: 'Generate a new certificate for various types (retirement, issuance, verification, etc.)',
  })
  @ApiBody({
    description: 'Certificate creation details',
    schema: {
      type: 'object',
      properties: {
        certificateType: { 
          type: 'string', 
          enum: Object.values(CertificateType),
          example: 'RETIREMENT' 
        },
        title: { type: 'string', example: 'Carbon Credit Retirement Certificate' },
        entityId: { type: 'string', example: 'ret_abc123' },
        entityType: { type: 'string', example: 'RETIREMENT_REQUEST' },
        recipientId: { type: 'string', example: 'company-uuid' },
        recipientName: { type: 'string', example: 'Green Energy Corp' },
        creditsAmount: { type: 'number', example: 1000 },
        validityPeriodDays: { type: 'number', example: 365 },
        certificateData: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              field: { type: 'string', example: 'projectName' },
              value: { example: 'Solar Farm Project Alpha' },
              label: { type: 'string', example: 'Project Name' },
              verified: { type: 'boolean', example: true },
            },
          },
        },
        registryReference: { type: 'string', example: 'VCS-001-2024' },
        blockchainTxHash: { type: 'string', example: '0x123...abc' },
        issuingAuthority: { type: 'string', example: 'Carbon Credit Marketplace Platform' },
        authorizedSignatory: { type: 'string', example: 'Chief Verification Officer' },
        metadata: { type: 'object' },
      },
      required: [
        'certificateType', 'title', 'entityId', 'entityType', 
        'recipientId', 'recipientName', 'creditsAmount', 'validityPeriodDays', 
        'certificateData', 'issuingAuthority', 'authorizedSignatory'
      ],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Certificate created successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Certificate created successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            certificateNumber: { type: 'string', example: 'RT-2024-123456-ABC' },
            certificateType: { type: 'string' },
            title: { type: 'string' },
            recipientName: { type: 'string' },
            creditsAmount: { type: 'number' },
            status: { type: 'string', example: 'ISSUED' },
            issueDate: { type: 'string', format: 'date-time' },
            expiryDate: { type: 'string', format: 'date-time' },
            verificationUrl: { type: 'string' },
            certificateHash: { type: 'string' },
            ipfsHash: { type: 'string' },
          },
        },
      },
    },
  })
  async createCertificate(@Body() createCertificateDto: CreateCertificateDto) {
    const result = await this.certificatesService.createCertificate(
      'mock-issuer-id',
      createCertificateDto,
    );

    return {
      success: true,
      message: 'Certificate created successfully',
      data: result,
    };
  }

  @Get()
  @ApiOperation({
    summary: 'Get certificates',
    description: 'Retrieve certificates with optional filtering by recipient, type, and status',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'recipientId', required: false, type: String, description: 'Filter by recipient ID' })
  @ApiQuery({ name: 'certificateType', required: false, enum: CertificateType, description: 'Filter by certificate type' })
  @ApiQuery({ name: 'status', required: false, enum: CertificateStatus, description: 'Filter by status' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Certificates retrieved successfully',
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
                  certificateNumber: { type: 'string' },
                  certificateType: { type: 'string' },
                  title: { type: 'string' },
                  recipientName: { type: 'string' },
                  creditsAmount: { type: 'number' },
                  status: { type: 'string' },
                  issueDate: { type: 'string', format: 'date-time' },
                  expiryDate: { type: 'string', format: 'date-time' },
                  verificationUrl: { type: 'string' },
                },
              },
            },
            pagination: { type: 'object' },
          },
        },
      },
    },
  })
  async getCertificates(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('recipientId') recipientId?: string,
    @Query('certificateType') certificateType?: CertificateType,
    @Query('status') status?: CertificateStatus,
  ) {
    const result = await this.certificatesService.getCertificates(
      recipientId,
      certificateType,
      status,
      page,
      limit,
    );

    return {
      success: true,
      data: result,
    };
  }

  @Get(':certificateId')
  @ApiOperation({
    summary: 'Get certificate details',
    description: 'Retrieve detailed information about a specific certificate',
  })
  @ApiParam({ name: 'certificateId', description: 'Certificate ID', example: 'cert_abc123' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Certificate details retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            certificateNumber: { type: 'string' },
            certificateType: { type: 'string' },
            title: { type: 'string' },
            entityId: { type: 'string' },
            entityType: { type: 'string' },
            recipientId: { type: 'string' },
            recipientName: { type: 'string' },
            creditsAmount: { type: 'number' },
            status: { type: 'string' },
            issueDate: { type: 'string', format: 'date-time' },
            expiryDate: { type: 'string', format: 'date-time' },
            certificateData: { type: 'array' },
            registryReference: { type: 'string' },
            blockchainTxHash: { type: 'string' },
            issuingAuthority: { type: 'string' },
            authorizedSignatory: { type: 'string' },
            certificateHash: { type: 'string' },
            ipfsHash: { type: 'string' },
            verificationUrl: { type: 'string' },
            qrCodeData: { type: 'string' },
            lastUpdated: { type: 'string', format: 'date-time' },
            metadata: { type: 'object' },
          },
        },
      },
    },
  })
  async getCertificateById(@Param('certificateId') certificateId: string) {
    const result = await this.certificatesService.getCertificateById(certificateId);

    return {
      success: true,
      data: result,
    };
  }

  @Get('number/:certificateNumber')
  @ApiOperation({
    summary: 'Get certificate by number',
    description: 'Retrieve certificate information using certificate number',
  })
  @ApiParam({ name: 'certificateNumber', description: 'Certificate Number', example: 'RT-2024-123456-ABC' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Certificate retrieved successfully',
  })
  async getCertificateByNumber(@Param('certificateNumber') certificateNumber: string) {
    const result = await this.certificatesService.getCertificateByNumber(certificateNumber);

    return {
      success: true,
      data: result,
    };
  }

  @Post('verify')
  @ApiOperation({
    summary: 'Verify certificate authenticity',
    description: 'Verify the authenticity and validity of a certificate using certificate number or hash',
  })
  @ApiBody({
    description: 'Certificate verification details',
    schema: {
      type: 'object',
      properties: {
        certificateIdentifier: { 
          type: 'string', 
          example: 'RT-2024-123456-ABC',
          description: 'Certificate number or hash' 
        },
        verificationContext: { 
          type: 'string', 
          example: 'Third-party verification request'
        },
      },
      required: ['certificateIdentifier'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Certificate verification completed',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            valid: { type: 'boolean', example: true },
            verificationResult: { 
              type: 'string', 
              enum: ['VALID', 'INVALID', 'EXPIRED', 'REVOKED'],
              example: 'VALID' 
            },
            message: { type: 'string', example: 'Certificate is valid and authentic' },
            certificate: {
              type: 'object',
              properties: {
                certificateNumber: { type: 'string' },
                certificateType: { type: 'string' },
                recipientName: { type: 'string' },
                creditsAmount: { type: 'number' },
                issueDate: { type: 'string', format: 'date-time' },
                expiryDate: { type: 'string', format: 'date-time' },
                status: { type: 'string' },
              },
            },
          },
        },
      },
    },
  })
  async verifyCertificate(
    @Body() verifyCertificateDto: VerifyCertificateDto,
    @Req() req: any,
  ) {
    const verifierIpAddress = req.ip || req.connection.remoteAddress || 'unknown';
    const result = await this.certificatesService.verifyCertificate(
      verifyCertificateDto.certificateIdentifier,
    );

    return {
      success: true,
      data: result,
    };
  }

  @Put(':certificateId/status')
  @ApiOperation({
    summary: 'Update certificate status (Admin only)',
    description: 'Update the status of a certificate (verify, revoke, etc.)',
  })
  @ApiParam({ name: 'certificateId', description: 'Certificate ID', example: 'cert_abc123' })
  @ApiBody({
    description: 'Status update details',
    schema: {
      type: 'object',
      properties: {
        status: { 
          type: 'string', 
          enum: ['ISSUED', 'VERIFIED', 'REVOKED', 'EXPIRED'],
          example: 'VERIFIED' 
        },
        reason: { 
          type: 'string', 
          example: 'Certificate verified by external auditor'
        },
        updatedBy: { type: 'string', example: 'admin-uuid' },
      },
      required: ['status', 'updatedBy'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Certificate status updated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Certificate status updated successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            certificateNumber: { type: 'string' },
            status: { type: 'string', example: 'VERIFIED' },
            lastUpdated: { type: 'string', format: 'date-time' },
            revokedBy: { type: 'string' },
            revokedDate: { type: 'string', format: 'date-time' },
            revocationReason: { type: 'string' },
          },
        },
      },
    },
  })
  async updateCertificateStatus(
    @Param('certificateId') certificateId: string,
    @Body() updateCertificateStatusDto: UpdateCertificateStatusDto,
  ) {
    const result = await this.certificatesService.updateCertificateStatus(
      certificateId,
      updateCertificateStatusDto.status,
      updateCertificateStatusDto.reason,
    );

    return {
      success: true,
      message: 'Certificate status updated successfully',
      data: result,
    };
  }

  @Get('templates')
  @ApiOperation({
    summary: 'Get certificate templates',
    description: 'Retrieve available certificate templates for different certificate types',
  })
  @ApiQuery({ name: 'certificateType', required: false, enum: CertificateType, description: 'Filter by certificate type' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Certificate templates retrieved successfully',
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
              certificateType: { type: 'string' },
              templateName: { type: 'string' },
              requiredFields: { type: 'array', items: { type: 'string' } },
              isActive: { type: 'boolean' },
              createdDate: { type: 'string', format: 'date-time' },
              lastUpdated: { type: 'string', format: 'date-time' },
            },
          },
        },
      },
    },
  })
  async getCertificateTemplates(@Query('certificateType') certificateType?: CertificateType) {
    const result = await this.certificatesService.getCertificateTemplates();

    return {
      success: true,
      data: result,
    };
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Get certificate statistics',
    description: 'Retrieve comprehensive certificate statistics and metrics',
  })
  @ApiQuery({ name: 'recipientId', required: false, type: String, description: 'Filter by recipient ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Certificate statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            totalCertificates: { type: 'number', example: 250 },
            issuedCertificates: { type: 'number', example: 200 },
            verifiedCertificates: { type: 'number', example: 180 },
            revokedCertificates: { type: 'number', example: 5 },
            expiredCertificates: { type: 'number', example: 15 },
            typeBreakdown: {
              type: 'object',
              properties: {
                RETIREMENT: { type: 'number', example: 120 },
                CREDIT_ISSUANCE: { type: 'number', example: 80 },
                EMISSIONS_VERIFICATION: { type: 'number', example: 50 },
              },
            },
            issuanceTrend: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  month: { type: 'string', example: '2024-01' },
                  count: { type: 'number', example: 25 },
                },
              },
            },
            totalVerifications: { type: 'number', example: 1250 },
          },
        },
      },
    },
  })
  async getCertificateStats(@Query('recipientId') recipientId?: string) {
    const result = await this.certificatesService.getCertificateStats();

    return {
      success: true,
      data: result,
    };
  }
}
