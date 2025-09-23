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

import { TokenizationService } from './tokenization.service';
import { RequestTokenizationDto } from './dto/request-tokenization.dto';

@ApiTags('Tokenization')
@Controller('tokenization')
export class TokenizationController {
  constructor(private tokenizationService: TokenizationService) {}

  @Post('request')
  @ApiOperation({
    summary: 'Request credit tokenization',
    description: 'Submit a request to tokenize registry credits into blockchain tokens',
  })
  @ApiBody({
    description: 'Tokenization request details',
    schema: {
      type: 'object',
      properties: {
        registryProjectId: { type: 'string', example: 'uuid' },
        quantityToTokenize: { type: 'number', example: 50000 },
        registryCreditSerialNumbers: {
          type: 'array',
          items: { type: 'string' },
          example: ['VCS-001-2024-001', 'VCS-001-2024-002'],
        },
        recipientAddress: { 
          type: 'string', 
          example: '0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1' 
        },
        metadata: { type: 'object' },
      },
      required: ['registryProjectId', 'quantityToTokenize', 'registryCreditSerialNumbers', 'recipientAddress'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Tokenization request submitted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Tokenization request submitted successfully' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            registryProjectId: { type: 'string' },
            quantityToTokenize: { type: 'number' },
            recipientAddress: { type: 'string' },
            status: { type: 'string', example: 'PENDING' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async requestTokenization(@Body() requestTokenizationDto: RequestTokenizationDto) {
    const result = await this.tokenizationService.requestTokenization(
      'mock-user-id',
      requestTokenizationDto,
    );

    return {
      success: true,
      message: 'Tokenization request submitted successfully',
      data: result,
    };
  }

  @Get('requests')
  @ApiOperation({
    summary: 'Get tokenization requests',
    description: 'Retrieve tokenization requests with optional user filtering',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'userId', required: false, type: String, description: 'Filter by user ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tokenization requests retrieved successfully',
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
                  registryProjectId: { type: 'string' },
                  quantityToTokenize: { type: 'number' },
                  recipientAddress: { type: 'string' },
                  status: { type: 'string' },
                  approvedBy: { type: 'string' },
                  rejectionReason: { type: 'string' },
                  tokenId: { type: 'string' },
                  mintTransactionHash: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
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
  async getTokenizationRequests(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('userId') userId?: string,
  ) {
    const result = await this.tokenizationService.getTokenizationRequests(userId, page, limit);

    return {
      success: true,
      data: result,
    };
  }

  @Put('requests/:requestId/approve')
  @ApiOperation({
    summary: 'Approve tokenization request',
    description: 'Approve a tokenization request and initiate minting process (Admin only)',
  })
  @ApiParam({ name: 'requestId', description: 'Request ID', example: 'tkn_abc123' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        approvalNotes: { type: 'string', example: 'All documents verified and approved' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tokenization request approved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Tokenization request approved and minting initiated' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            status: { type: 'string', example: 'APPROVED' },
            approvedBy: { type: 'string' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async approveTokenization(
    @Param('requestId') requestId: string,
    @Body() body: { approvalNotes?: string },
  ) {
    const result = await this.tokenizationService.approveTokenization(
      'mock-admin-id',
      requestId,
      body.approvalNotes,
    );

    return {
      success: true,
      message: 'Tokenization request approved and minting initiated',
      data: result,
    };
  }

  @Put('requests/:requestId/reject')
  @ApiOperation({
    summary: 'Reject tokenization request',
    description: 'Reject a tokenization request with reason (Admin only)',
  })
  @ApiParam({ name: 'requestId', description: 'Request ID', example: 'tkn_abc123' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        rejectionReason: { 
          type: 'string', 
          example: 'Insufficient documentation or registry verification failed' 
        },
      },
      required: ['rejectionReason'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tokenization request rejected',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Tokenization request rejected' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            status: { type: 'string', example: 'REJECTED' },
            rejectionReason: { type: 'string' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async rejectTokenization(
    @Param('requestId') requestId: string,
    @Body() body: { rejectionReason: string },
  ) {
    const result = await this.tokenizationService.rejectTokenization(
      'mock-admin-id',
      requestId,
      body.rejectionReason,
    );

    return {
      success: true,
      message: 'Tokenization request rejected',
      data: result,
    };
  }

  @Get('tokens')
  @ApiOperation({
    summary: 'Get tokenized credits',
    description: 'Retrieve tokenized carbon credits with optional user filtering',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'userId', required: false, type: String, description: 'Filter by owner ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tokenized credits retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            credits: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  tokenId: { type: 'string' },
                  tokenContractAddress: { type: 'string' },
                  registryProjectId: { type: 'string' },
                  tokenQuantity: { type: 'number' },
                  currentOwnerId: { type: 'string' },
                  status: { type: 'string' },
                  mintTransactionHash: { type: 'string' },
                  metadataIpfsHash: { type: 'string' },
                  mintDate: { type: 'string', format: 'date-time' },
                },
              },
            },
            pagination: { type: 'object' },
          },
        },
      },
    },
  })
  async getTokenizedCredits(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('userId') userId?: string,
  ) {
    const result = await this.tokenizationService.getTokenizedCredits(userId, page, limit);

    return {
      success: true,
      data: result,
    };
  }

  @Get('tokens/:creditId')
  @ApiOperation({
    summary: 'Get tokenized credit details',
    description: 'Retrieve detailed information about a specific tokenized credit',
  })
  @ApiParam({ name: 'creditId', description: 'Tokenized credit ID', example: 'tkn_xyz789' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tokenized credit details retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            tokenId: { type: 'string' },
            tokenContractAddress: { type: 'string' },
            registryProjectId: { type: 'string' },
            registryCreditSerialNumbers: {
              type: 'array',
              items: { type: 'string' },
            },
            tokenQuantity: { type: 'number' },
            currentOwnerId: { type: 'string' },
            status: { type: 'string' },
            mintTransactionHash: { type: 'string' },
            metadataIpfsHash: { type: 'string' },
            mintDate: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async getTokenizedCreditById(@Param('creditId') creditId: string) {
    const result = await this.tokenizationService.getTokenizedCreditById(creditId);

    return {
      success: true,
      data: result,
    };
  }

  @Post('transfer')
  @ApiOperation({
    summary: 'Transfer tokens',
    description: 'Transfer tokenized credits to another address',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        toAddress: { 
          type: 'string', 
          example: '0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1' 
        },
        tokenId: { type: 'string', example: '1672531200abc' },
        quantity: { type: 'number', example: 1000 },
      },
      required: ['toAddress', 'tokenId', 'quantity'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Token transfer initiated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Token transfer initiated successfully' },
        data: {
          type: 'object',
          properties: {
            txHash: { type: 'string', example: '0x1234567890abcdef...' },
          },
        },
      },
    },
  })
  async transferToken(
    @Body() body: { toAddress: string; tokenId: string; quantity: number },
  ) {
    const result = await this.tokenizationService.transferToken(
      'mock-user-id',
      body.toAddress,
      body.tokenId,
      'mock-transaction-hash',
    );

    return {
      success: true,
      message: 'Token transfer initiated successfully',
      data: result,
    };
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Get tokenization statistics',
    description: 'Retrieve comprehensive tokenization statistics',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tokenization statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            totalRequests: { type: 'number', example: 85 },
            pendingRequests: { type: 'number', example: 12 },
            approvedRequests: { type: 'number', example: 5 },
            completedRequests: { type: 'number', example: 65 },
            rejectedRequests: { type: 'number', example: 3 },
            totalTokenizedCredits: { type: 'number', example: 65 },
            totalTokensInCirculation: { type: 'number', example: 3250000 },
            mintedTokens: { type: 'number', example: 45 },
            listedTokens: { type: 'number', example: 15 },
            soldTokens: { type: 'number', example: 3 },
            retiredTokens: { type: 'number', example: 2 },
          },
        },
      },
    },
  })
  async getTokenizationStats() {
    const stats = await this.tokenizationService.getTokenizationStats();

    return {
      success: true,
      data: stats,
    };
  }
}

