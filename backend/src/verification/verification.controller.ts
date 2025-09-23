import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
} from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';

import { VerificationService } from './verification.service';

@ApiTags('Verification')
@Controller('verification')
export class VerificationController {
  constructor(private verificationService: VerificationService) {}

  @Post('identity')
  @UseInterceptors(FilesInterceptor('documents', 5))
  @ApiOperation({
    summary: 'Submit identity verification',
    description: 'Submit identity documents for KYC verification',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Identity verification submitted successfully',
  })
  async submitIdentityVerification(
    @Body() body: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    const result = await this.verificationService.submitIdentityVerification(
      'mock-user-id',
      files,
    );

    return {
      success: true,
      message: 'Verification endpoint is working',
      data: result,
    };
  }

  @Post('business')
  @ApiOperation({
    summary: 'Submit business verification',
    description: 'Submit business information for KYB verification',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Business verification submitted successfully',
  })
  async submitBusinessVerification(@Body() businessData: any) {
    const result = await this.verificationService.submitBusinessVerification(
      'mock-user-id',
      businessData,
    );

    return {
      success: true,
      message: 'Verification endpoint is working',
      data: result,
    };
  }

  @Get('status')
  @ApiOperation({
    summary: 'Get verification status',
    description: 'Get current verification status for the user',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Verification status retrieved successfully',
  })
  async getVerificationStatus() {
    const result = await this.verificationService.getVerificationStatus('mock-user-id');

    return {
      success: true,
      message: 'Verification endpoint is working',
      data: result,
    };
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Get verification statistics',
    description: 'Retrieve verification statistics and metrics',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Verification statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            totalVerifications: { type: 'number', example: 150 },
            pendingVerifications: { type: 'number', example: 25 },
            completedVerifications: { type: 'number', example: 125 },
            verificationsByLevel: {
              type: 'object',
              properties: {
                BASIC: { type: 'number', example: 75 },
                ENHANCED: { type: 'number', example: 50 },
                PREMIUM: { type: 'number', example: 25 },
              },
            },
            averageProcessingTime: { type: 'number', example: 2.5 },
          },
        },
      },
    },
  })
  async getVerificationStats() {
    const result = await this.verificationService.getVerificationStats();
    
    return {
      success: true,
      data: result,
    };
  }
}

