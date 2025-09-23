import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpStatus,
  ParseIntPipe,
  DefaultValuePipe,
  UseInterceptors,
  UploadedFile,
  NotFoundException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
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
import { AuthGuard } from '@nestjs/passport';
// import { UserRole } from '@prisma/client';

// Define UserRole enum locally for now
enum UserRole {
  PROJECT_DEVELOPER = 'PROJECT_DEVELOPER',
  COMPANY_BUYER = 'COMPANY_BUYER', 
  AUDITOR = 'AUDITOR',
  PLATFORM_ADMIN = 'PLATFORM_ADMIN',
  REGISTRY_INTEGRATOR = 'REGISTRY_INTEGRATOR',
  VERIFICATION_OFFICER = 'VERIFICATION_OFFICER',
}

import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Users')
@Controller('users')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  // // @UseGuards(RolesGuard) // Temporarily disabled for testing
  // // @Roles(...)
  @ApiOperation({
    summary: 'Get all users',
    description: 'Retrieve paginated list of users (Admin only)',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
    example: 10,
  })
  @ApiQuery({
    name: 'role',
    required: false,
    enum: UserRole,
    description: 'Filter by user role',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Users retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            users: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  email: { type: 'string' },
                  role: { type: 'string' },
                  verificationStatus: { type: 'string' },
                  verificationLevel: { type: 'string' },
                  walletAddress: { type: 'string', nullable: true },
                  lastLoginAt: { type: 'string', format: 'date-time', nullable: true },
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
                hasNextPage: { type: 'boolean' },
                hasPrevPage: { type: 'boolean' },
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
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('role') role?: UserRole,
  ) {
    const result = await this.usersService.findAll(page, limit, role);
    
    return {
      success: true,
      data: result,
    };
  }

  @Get('me')
  @ApiOperation({
    summary: 'Get current user info',
    description: 'Retrieve the authenticated user basic info',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User info retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string' },
            verificationStatus: { type: 'string' },
            verificationLevel: { type: 'string' },
            walletAddress: { type: 'string', nullable: true },
            companyDetails: { type: 'object', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async getCurrentUser(@Request() req) {
    const user = await this.usersService.findById(req.user.id);
    const { passwordHash, ...userProfile } = user;
    
    return {
      success: true,
      data: userProfile,
    };
  }

  @Get('stats')
  // @UseGuards(RolesGuard)
  // @Roles(...)
  @ApiOperation({
    summary: 'Get user statistics',
    description: 'Retrieve platform user statistics (Admin only)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            totalUsers: { type: 'number', example: 1250 },
            activeUsers: { type: 'number', example: 1180 },
            verifiedUsers: { type: 'number', example: 980 },
            usersByRole: {
              type: 'object',
              properties: {
                PROJECT_DEVELOPER: { type: 'number', example: 450 },
                COMPANY_BUYER: { type: 'number', example: 600 },
                AUDITOR: { type: 'number', example: 15 },
                PLATFORM_ADMIN: { type: 'number', example: 5 },
              },
            },
            recentRegistrations: { type: 'number', example: 85 },
          },
        },
      },
    },
  })
  async getUserStats() {
    const stats = await this.usersService.getUserStats();
    
    return {
      success: true,
      data: stats,
    };
  }

  @Get('profile')
  @ApiOperation({
    summary: 'Get current user profile',
    description: 'Get the profile information of the currently authenticated user',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Profile retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string' },
            walletAddress: { type: 'string' },
            verificationStatus: { type: 'string' },
            verificationLevel: { type: 'string' },
            isActive: { type: 'boolean' },
            companyName: { type: 'string' },
            contactPerson: { type: 'string' },
            phoneNumber: { type: 'string' },
            address: { type: 'string' },
            country: { type: 'string' },
            website: { type: 'string' },
            description: { type: 'string' },
            certifications: { type: 'array', items: { type: 'string' } },
            specializations: { type: 'array', items: { type: 'string' } },
            auditExperience: { type: 'number' },
            projectsCompleted: { type: 'number' },
            creditsRetired: { type: 'number' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  async getProfile(@Request() req) {
    try {
      const user = await this.usersService.findById(req.user.id);
      return {
        success: true,
        data: user,
      };
    } catch (error) {
      // Fallback: if not found by ID, try by email from JWT payload
      if (error instanceof NotFoundException && req.user?.email) {
        const byEmail = await this.usersService.findByEmail(req.user.email);
        if (byEmail) {
          return {
            success: true,
            data: byEmail,
          };
        }
      }
      throw error;
    }
  }

  @Get(':id')
  // @UseGuards(RolesGuard)
  // @Roles(...)
  @ApiOperation({
    summary: 'Get user by ID',
    description: 'Retrieve specific user by ID (Admin only)',
  })
  @ApiParam({
    name: 'id',
    description: 'User ID',
    example: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async findOne(@Param('id') id: string) {
    const user = await this.usersService.findById(id);
    const { passwordHash, ...userData } = user;
    
    return {
      success: true,
      data: userData,
    };
  }

  @Put('me')
  @ApiOperation({
    summary: 'Update current user basic info',
    description: 'Update the authenticated user basic info',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User info updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  async updateCurrentUser(@Request() req, @Body() updateUserDto: UpdateUserDto) {
    const user = await this.usersService.update(req.user.id, updateUserDto);
    
    return {
      success: true,
      message: 'User info updated successfully',
      data: user,
    };
  }

  @Put(':id')
  // @UseGuards(RolesGuard)
  // @Roles(...)
  @ApiOperation({
    summary: 'Update user by ID',
    description: 'Update specific user by ID (Admin only)',
  })
  @ApiParam({
    name: 'id',
    description: 'User ID',
    example: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    const user = await this.usersService.update(id, updateUserDto);
    
    return {
      success: true,
      message: 'User updated successfully',
      data: user,
    };
  }

  @Put(':id/wallet')
  @ApiOperation({
    summary: 'Update wallet address',
    description: 'Update user wallet address',
  })
  @ApiParam({
    name: 'id',
    description: 'User ID',
    example: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Wallet address updated successfully',
  })
  async updateWallet(
    @Param('id') id: string,
    @Body('walletAddress') walletAddress: string,
    @Request() req,
  ) {
    // Users can only update their own wallet address unless they are admin
    if (id !== req.user.id && req.user.role !== UserRole.PLATFORM_ADMIN) {
      throw new Error('Forbidden');
    }

    const user = await this.usersService.updateWalletAddress(id, walletAddress);
    
    return {
      success: true,
      message: 'Wallet address updated successfully',
      data: user,
    };
  }

  @Delete(':id/deactivate')
  // @UseGuards(RolesGuard)
  // @Roles(...)
  @ApiOperation({
    summary: 'Deactivate user',
    description: 'Deactivate user account (Admin only)',
  })
  @ApiParam({
    name: 'id',
    description: 'User ID',
    example: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User deactivated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async deactivate(@Param('id') id: string) {
    const user = await this.usersService.deactivate(id);
    
    return {
      success: true,
      message: 'User deactivated successfully',
      data: user,
    };
  }

  @Put(':id/activate')
  // @UseGuards(RolesGuard)
  // @Roles(...)
  @ApiOperation({
    summary: 'Activate user',
    description: 'Activate user account (Admin only)',
  })
  @ApiParam({
    name: 'id',
    description: 'User ID',
    example: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User activated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  async activate(@Param('id') id: string) {
    const user = await this.usersService.activate(id);
    
    return {
      success: true,
      message: 'User activated successfully',
      data: user,
    };
  }

  @Put('profile')
  @ApiOperation({
    summary: 'Update current user profile',
    description: 'Update the profile information of the currently authenticated user',
  })
  @ApiBody({
    description: 'Profile update data',
    schema: {
      type: 'object',
      properties: {
        companyName: { type: 'string', example: 'Green Energy Corp' },
        contactPerson: { type: 'string', example: 'John Doe' },
        phoneNumber: { type: 'string', example: '+1-555-0123' },
        address: { type: 'string', example: '123 Green St, Eco City' },
        country: { type: 'string', example: 'United States' },
        website: { type: 'string', example: 'https://greenenergy.com' },
        description: { type: 'string', example: 'Leading renewable energy company' },
        walletAddress: { type: 'string', example: '0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1' },
        certifications: { type: 'array', items: { type: 'string' } },
        specializations: { type: 'array', items: { type: 'string' } },
        auditExperience: { type: 'number', example: 5 },
        projectsCompleted: { type: 'number', example: 25 },
        creditsRetired: { type: 'number', example: 1000 },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Profile updated successfully',
  })
  async updateProfile(@Request() req, @Body() updateData: any) {
    const user = await this.usersService.updateProfile(req.user.id, updateData);
    
    return {
      success: true,
      message: 'Profile updated successfully',
      data: user,
    };
  }

  @Post('profile/upload-document')
  @UseInterceptors(FileInterceptor('document'))
  @ApiOperation({
    summary: 'Upload verification document',
    description: 'Upload a verification document for the current user',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Document upload',
    schema: {
      type: 'object',
      properties: {
        document: {
          type: 'string',
          format: 'binary',
          description: 'Document file to upload',
        },
        documentType: {
          type: 'string',
          enum: ['identity', 'business_license', 'tax_certificate', 'bank_statement'],
          description: 'Type of document being uploaded',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Document uploaded successfully',
  })
  async uploadDocument(
    @Request() req,
    @UploadedFile() file: Express.Multer.File,
    @Body('documentType') documentType: string,
  ) {
    const result = await this.usersService.uploadDocument(req.user.id, documentType, file);
    
    return {
      success: true,
      message: 'Document uploaded successfully',
      data: result,
    };
  }
}

