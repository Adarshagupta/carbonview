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

import { EmissionsService } from './emissions.service';
import { CreateEmissionsReportDto, ActivityType } from './dto/create-emissions-report.dto';
import { CalculateEmissionsDto } from './dto/calculate-emissions.dto';

@ApiTags('Emissions')
@Controller('emissions')
export class EmissionsController {
  constructor(private emissionsService: EmissionsService) {}

  @Post('calculate')
  @ApiOperation({
    summary: 'Calculate emissions',
    description: 'Calculate emissions for a specific activity using standard emission factors',
  })
  @ApiBody({
    description: 'Activity details for emission calculation',
    schema: {
      type: 'object',
      properties: {
        activityType: { 
          type: 'string', 
          enum: Object.values(ActivityType),
          example: 'ELECTRICITY_CONSUMPTION' 
        },
        scope: { 
          type: 'string', 
          enum: ['SCOPE_1', 'SCOPE_2', 'SCOPE_3'],
          example: 'SCOPE_2' 
        },
        quantity: { type: 'number', example: 12500 },
        unit: { type: 'string', example: 'kWh' },
        country: { type: 'string', example: 'US' },
        fuelType: { type: 'string', example: 'Natural Gas' },
        vehicleType: { type: 'string', example: 'Passenger Car' },
        distance: { type: 'number', example: 1000 },
      },
      required: ['activityType', 'scope', 'quantity', 'unit', 'country'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Emissions calculated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            activityType: { type: 'string' },
            scope: { type: 'string' },
            quantity: { type: 'number' },
            unit: { type: 'string' },
            emissionFactor: { type: 'number', example: 0.4 },
            emissionFactorUnit: { type: 'string', example: 'kg CO2e/kWh' },
            calculatedEmissions: { type: 'number', example: 5000 },
            source: { type: 'string', example: 'EPA eGRID 2022' },
            methodology: { type: 'string' },
            calculationDetails: {
              type: 'object',
              properties: {
                formula: { type: 'string', example: '12500 kWh Ã— 0.4 kg CO2e/kWh' },
                result: { type: 'string', example: '5000 kg CO2e' },
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Emission factor not found for the specified parameters',
  })
  async calculateEmissions(@Body() calculateEmissionsDto: CalculateEmissionsDto) {
    const result = await this.emissionsService.calculateEmissions(calculateEmissionsDto);

    return {
      success: true,
      data: result,
    };
  }

  @Post('reports')
  @UseInterceptors(FilesInterceptor('supportingDocuments', 10))
  @ApiOperation({
    summary: 'Create emissions report',
    description: 'Submit a comprehensive emissions report with activity data and supporting documents',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Emissions report data and supporting documents',
    schema: {
      type: 'object',
      properties: {
        reportingPeriodStart: { type: 'string', format: 'date', example: '2024-01-01' },
        reportingPeriodEnd: { type: 'string', format: 'date', example: '2024-12-31' },
        scope1Emissions: { type: 'number', example: 1250.5 },
        scope2Emissions: { type: 'number', example: 2340.8 },
        scope3Emissions: { type: 'number', example: 5670.2 },
        totalEmissions: { type: 'number', example: 9261.5 },
        calculationMethodology: { type: 'string', example: 'GHG Protocol Corporate Standard' },
        activityData: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              activityType: { type: 'string', enum: Object.values(ActivityType) },
              scope: { type: 'string', enum: ['SCOPE_1', 'SCOPE_2', 'SCOPE_3'] },
              quantity: { type: 'number' },
              unit: { type: 'string' },
              emissionFactor: { type: 'number' },
              emissionFactorUnit: { type: 'string' },
              calculatedEmissions: { type: 'number' },
              notes: { type: 'string' },
            },
          },
        },
        supportingDocuments: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: 'Supporting documents (PDF, Excel, etc.)',
        },
        metadata: { type: 'object' },
      },
      required: [
        'reportingPeriodStart',
        'reportingPeriodEnd',
        'scope1Emissions',
        'scope2Emissions',
        'totalEmissions',
        'calculationMethodology',
        'activityData',
      ],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Emissions report created successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Emissions report submitted successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            companyId: { type: 'string' },
            reportingPeriodStart: { type: 'string', format: 'date-time' },
            reportingPeriodEnd: { type: 'string', format: 'date-time' },
            totalEmissions: { type: 'number' },
            verificationStatus: { type: 'string', example: 'UNVERIFIED' },
            submissionDate: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async createEmissionsReport(
    @Body() createEmissionsReportDto: CreateEmissionsReportDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    const result = await this.emissionsService.createEmissionsReport(
      'mock-company-id',
      createEmissionsReportDto,
      files,
    );

    return {
      success: true,
      message: 'Emissions report submitted successfully',
      data: result,
    };
  }

  @Get('reports')
  @ApiOperation({
    summary: 'Get emissions reports',
    description: 'Retrieve emissions reports with optional company filtering',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'companyId', required: false, type: String, description: 'Filter by company ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Emissions reports retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            reports: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  companyId: { type: 'string' },
                  reportingPeriodStart: { type: 'string', format: 'date-time' },
                  reportingPeriodEnd: { type: 'string', format: 'date-time' },
                  scope1Emissions: { type: 'number' },
                  scope2Emissions: { type: 'number' },
                  scope3Emissions: { type: 'number' },
                  totalEmissions: { type: 'number' },
                  verificationStatus: { type: 'string' },
                  submissionDate: { type: 'string', format: 'date-time' },
                },
              },
            },
            pagination: { type: 'object' },
          },
        },
      },
    },
  })
  async getEmissionsReports(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('companyId') companyId?: string,
  ) {
    const result = await this.emissionsService.getEmissionsReports(companyId, undefined, page, limit);

    return {
      success: true,
      data: result,
    };
  }

  @Get('reports/:reportId')
  @ApiOperation({
    summary: 'Get emissions report details',
    description: 'Retrieve detailed information about a specific emissions report',
  })
  @ApiParam({ name: 'reportId', description: 'Report ID', example: 'emi_abc123' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Emissions report details retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            companyId: { type: 'string' },
            reportingPeriodStart: { type: 'string', format: 'date-time' },
            reportingPeriodEnd: { type: 'string', format: 'date-time' },
            scope1Emissions: { type: 'number' },
            scope2Emissions: { type: 'number' },
            scope3Emissions: { type: 'number' },
            totalEmissions: { type: 'number' },
            calculationMethodology: { type: 'string' },
            activityData: { type: 'array' },
            supportingDocuments: { type: 'array', items: { type: 'string' } },
            verificationStatus: { type: 'string' },
            verifiedBy: { type: 'string' },
            verificationNotes: { type: 'string' },
            submissionDate: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async getEmissionsReportById(@Param('reportId') reportId: string) {
    const result = await this.emissionsService.getEmissionsReportById(reportId);

    return {
      success: true,
      data: result,
    };
  }

  @Put('reports/:reportId')
  @ApiOperation({
    summary: 'Update emissions report',
    description: 'Update an existing emissions report (only if not verified)',
  })
  @ApiParam({ name: 'reportId', description: 'Report ID', example: 'emi_abc123' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        scope1Emissions: { type: 'number' },
        scope2Emissions: { type: 'number' },
        scope3Emissions: { type: 'number' },
        totalEmissions: { type: 'number' },
        calculationMethodology: { type: 'string' },
        activityData: { type: 'array' },
        metadata: { type: 'object' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Emissions report updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot update verified report',
  })
  async updateEmissionsReport(
    @Param('reportId') reportId: string,
    @Body() updateData: any,
  ) {
    const result = await this.emissionsService.updateEmissionsReport(
      reportId,
      'mock-company-id',
      updateData,
    );

    return {
      success: true,
      message: 'Emissions report updated successfully',
      data: result,
    };
  }

  @Put('reports/:reportId/verify')
  @ApiOperation({
    summary: 'Verify emissions report (Auditor only)',
    description: 'Verify or reject an emissions report with auditor notes',
  })
  @ApiParam({ name: 'reportId', description: 'Report ID', example: 'emi_abc123' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: { 
          type: 'string', 
          enum: ['VERIFIED', 'REJECTED'],
          example: 'VERIFIED' 
        },
        notes: { 
          type: 'string', 
          example: 'All calculations verified and methodology approved' 
        },
      },
      required: ['status'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Emissions report verification updated',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Emissions report verified successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            verificationStatus: { type: 'string', example: 'VERIFIED' },
            verifiedBy: { type: 'string' },
            verificationNotes: { type: 'string' },
          },
        },
      },
    },
  })
  async verifyEmissionsReport(
    @Param('reportId') reportId: string,
    @Body() body: { status: 'VERIFIED' | 'REJECTED'; notes?: string },
  ) {
    const result = await this.emissionsService.verifyEmissionsReport(
      reportId,
      'mock-auditor-id',
      body.status,
      body.notes,
    );

    return {
      success: true,
      message: `Emissions report ${body.status.toLowerCase()} successfully`,
      data: result,
    };
  }

  @Get('factors')
  @ApiOperation({
    summary: 'Get emission factors',
    description: 'Retrieve available emission factors with optional filtering',
  })
  @ApiQuery({ name: 'country', required: false, type: String, example: 'US' })
  @ApiQuery({ 
    name: 'activityType', 
    required: false, 
    enum: ActivityType,
    description: 'Filter by activity type' 
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Emission factors retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              activityType: { type: 'string' },
              scope: { type: 'string' },
              country: { type: 'string' },
              unit: { type: 'string' },
              factor: { type: 'number' },
              factorUnit: { type: 'string' },
              source: { type: 'string' },
              year: { type: 'number' },
            },
          },
        },
      },
    },
  })
  async getEmissionFactors(
    @Query('country') country?: string,
    @Query('activityType') activityType?: ActivityType,
  ) {
    const result = await this.emissionsService.getEmissionFactors();

    return {
      success: true,
      data: result,
    };
  }

  @Get('analytics')
  @ApiOperation({
    summary: 'Get emissions analytics',
    description: 'Retrieve comprehensive emissions analytics and trends',
  })
  @ApiQuery({ name: 'companyId', required: false, type: String, description: 'Filter by company ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Emissions analytics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            totalReports: { type: 'number', example: 25 },
            totalEmissions: { type: 'number', example: 125000.75 },
            averageEmissions: { type: 'number', example: 5000.03 },
            scope1Total: { type: 'number', example: 45000.25 },
            scope2Total: { type: 'number', example: 55000.50 },
            scope3Total: { type: 'number', example: 25000.00 },
            verificationStatus: {
              type: 'object',
              properties: {
                VERIFIED: { type: 'number', example: 15 },
                PENDING: { type: 'number', example: 5 },
                UNVERIFIED: { type: 'number', example: 5 },
              },
            },
            emissionsTrend: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  month: { type: 'string', example: '2024-01' },
                  emissions: { type: 'number', example: 12500.5 },
                },
              },
            },
          },
        },
      },
    },
  })
  async getEmissionsAnalytics(@Query('companyId') companyId?: string) {
    const result = await this.emissionsService.getEmissionsAnalytics(companyId);

    return {
      success: true,
      data: result,
    };
  }
}

