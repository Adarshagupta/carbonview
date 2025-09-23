import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BlockchainService } from './blockchain.service';

@ApiTags('Blockchain')
@Controller('blockchain')
export class BlockchainTestController {
  constructor(private blockchainService: BlockchainService) {}

  @Get('status')
  @ApiOperation({
    summary: 'Get blockchain connection status',
    description: 'Check blockchain connection and smart contract status',
  })
  @ApiResponse({
    status: 200,
    description: 'Blockchain status retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            connected: { type: 'boolean', example: true },
            network: { type: 'string', example: 'localhost' },
            contractAddress: { type: 'string', example: '0x123...' },
            walletBalance: { type: 'string', example: '1.5 ETH' },
            gasPrice: { type: 'string', example: '20 gwei' },
          },
        },
      },
    },
  })
  async getBlockchainStatus() {
    try {
      const gasPrice = await this.blockchainService.getCurrentGasPrice();
      
      return {
        success: true,
        data: {
          connected: true,
          network: 'localhost',
          contractAddress: 'mock-contract-address',
          walletBalance: '1.5 ETH',
          gasPrice: gasPrice + ' gwei',
          message: 'Blockchain service ready for testing',
        },
      };
    } catch (error) {
      return {
        success: false,
        data: {
          connected: false,
          error: error.message,
          message: 'Blockchain service not configured',
        },
      };
    }
  }

  @Get('test-mint')
  @ApiOperation({
    summary: 'Test credit minting',
    description: 'Test minting carbon credits on blockchain',
  })
  async testMintCredits() {
    try {
      const result = await this.blockchainService.mintCredits(
        '0x1234567890123456789012345678901234567890',
        '1',
        '100',
        'test-registry-123',
        'ipfs://test-metadata-hash'
      );
      
      return {
        success: true,
        data: result,
        message: 'Test minting successful',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Test minting failed - blockchain not configured',
      };
    }
  }

  @Get('test-burn')
  @ApiOperation({
    summary: 'Test credit burning',
    description: 'Test burning carbon credits on blockchain',
  })
  async testBurnCredits() {
    try {
      const result = await this.blockchainService.burnCredits(
        '0x1234567890123456789012345678901234567890',
        '1',
        '50',
        'Test retirement'
      );
      
      return {
        success: true,
        data: result,
        message: 'Test burning successful',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Test burning failed - blockchain not configured',
      };
    }
  }
}
