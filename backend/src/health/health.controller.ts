import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({
    summary: 'Health check',
    description: 'Check if the API is running',
  })
  @ApiResponse({
    status: 200,
    description: 'API is healthy',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        timestamp: { type: 'string', example: '2024-01-20T15:30:00Z' },
        uptime: { type: 'number', example: 3600 },
        version: { type: 'string', example: '1.0.0' },
        services: {
          type: 'object',
          properties: {
            api: { type: 'string', example: 'connected' },
            storage: { type: 'string', example: 'ready' },
            blockchain: { type: 'string', example: 'ready' },
          },
        },
      },
    },
  })
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
      services: {
        api: 'connected',
        storage: 'ready',
        blockchain: 'ready',
        database: 'pending-configuration',
      },
      message: '🎉 Carbon Credit Marketplace API is running successfully!',
    };
  }
}
