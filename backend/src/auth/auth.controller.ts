import {
  Controller,
  Post,
  Get,
  Body,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';

import { AuthService } from './auth.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({
    summary: 'Register new user',
    description: 'Register a new user account with role selection and company details',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'developer@example.com' },
        password: { type: 'string', example: 'SecurePass123!' },
        role: { type: 'string', example: 'PROJECT_DEVELOPER' },
        companyDetails: {
          type: 'object',
          properties: {
            companyName: { type: 'string', example: 'Green Energy Solutions Ltd' },
            businessType: { type: 'string', example: 'CORPORATION' },
          },
        },
      },
      required: ['email', 'password', 'role'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'User registered successfully',
  })
  async register(@Body() registerDto: any) {
    const result = await this.authService.register(registerDto);
    
    return {
      success: true,
      message: 'User registered successfully',
      data: result,
    };
  }

  @Post('login')
  @ApiOperation({
    summary: 'User login',
    description: 'Authenticate user and return JWT tokens',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'developer@example.com' },
        password: { type: 'string', example: 'SecurePass123!' },
      },
      required: ['email', 'password'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Login successful',
  })
  async login(@Body() loginDto: any) {
    const result = await this.authService.login(loginDto);
    
    return {
      success: true,
      message: 'Login successful',
      data: result,
    };
  }


  @Post('logout')
  @ApiOperation({
    summary: 'User logout',
    description: 'Logout user and invalidate tokens',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Logout successful',
  })
  async logout() {
    const result = await this.authService.logout('mock-user-id');
    
    return {
      success: true,
      ...result,
    };
  }
}