import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private prisma: PrismaService) {}
  async create(createUserDto: any) {
    return {
      id: 'mock-user-id',
      email: createUserDto.email,
      role: createUserDto.role,
      verificationStatus: 'UNVERIFIED',
      verificationLevel: 'BASIC',
      walletAddress: null,
      createdAt: new Date(),
    };
  }

  async findAll(page = 1, limit = 10, role?: any) {
    return {
      users: [],
      pagination: {
        currentPage: page,
        totalPages: 0,
        totalItems: 0,
        itemsPerPage: limit,
        hasNextPage: false,
        hasPrevPage: false,
      },
    };
  }

  async findById(id: string) {
    try {
      const user = await (this.prisma as any).user.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          role: true,
          walletAddress: true,
          verificationStatus: true,
          verificationLevel: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
          companyName: true,
          contactPerson: true,
          phoneNumber: true,
          address: true,
          country: true,
          website: true,
          description: true,
          certifications: true,
          specializations: true,
          auditExperience: true,
          projectsCompleted: true,
          creditsRetired: true,
          identityDocument: true,
          businessLicense: true,
          taxCertificate: true,
          bankStatement: true,
        },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Parse JSON fields
      const parsedUser = {
        ...user,
        certifications: user.certifications ? JSON.parse(user.certifications) : [],
        specializations: user.specializations ? JSON.parse(user.specializations) : [],
      };

      return parsedUser;
    } catch (error) {
      this.logger.error('Error finding user by ID:', error);
      throw error;
    }
  }

  /**
   * Lightweight lookup for auth validation. Returns null instead of throwing.
   */
  async findByIdForAuth(id: string) {
    try {
      const user = await (this.prisma as any).user.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          role: true,
          verificationStatus: true,
          verificationLevel: true,
          isActive: true,
        },
      });

      return user || null;
    } catch (error) {
      this.logger.error('Error finding user by ID for auth:', error);
      return null;
    }
  }

  async findByEmail(email: string) {
    try {
      const user = await (this.prisma as any).user.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          passwordHash: true,
          role: true,
          walletAddress: true,
          verificationStatus: true,
          verificationLevel: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
          companyName: true,
          contactPerson: true,
          phoneNumber: true,
          address: true,
          country: true,
          website: true,
          description: true,
          certifications: true,
          specializations: true,
          auditExperience: true,
          projectsCompleted: true,
          creditsRetired: true,
        },
      });

      if (!user) {
        return null;
      }

      // Parse JSON fields
      const parsedUser = {
        ...user,
        certifications: user.certifications ? JSON.parse(user.certifications) : [],
        specializations: user.specializations ? JSON.parse(user.specializations) : [],
      };

      return parsedUser;
    } catch (error) {
      this.logger.error('Error finding user by email:', error);
      throw error;
    }
  }

  async update(id: string, updateUserDto: any) {
    try {
      const updatedUser = await (this.prisma as any).user.update({
        where: { id },
        data: updateUserDto,
        select: {
          id: true,
          email: true,
          role: true,
          walletAddress: true,
          verificationStatus: true,
          verificationLevel: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
          companyName: true,
          contactPerson: true,
          phoneNumber: true,
          address: true,
          country: true,
          website: true,
          description: true,
          certifications: true,
          specializations: true,
          auditExperience: true,
          projectsCompleted: true,
          creditsRetired: true,
        },
      });

      // Parse JSON fields
      const parsedUser = {
        ...updatedUser,
        certifications: updatedUser.certifications ? JSON.parse(updatedUser.certifications) : [],
        specializations: updatedUser.specializations ? JSON.parse(updatedUser.specializations) : [],
      };

      return parsedUser;
    } catch (error) {
      this.logger.error('Error updating user:', error);
      throw error;
    }
  }

  async updateLastLogin(id: string) {
    // Placeholder
  }

  async updateWalletAddress(id: string, walletAddress: string) {
    return {
      id,
      email: 'mock@example.com',
      walletAddress,
      updatedAt: new Date(),
    };
  }

  async deactivate(id: string) {
    return {
      id,
      email: 'mock@example.com',
      isActive: false,
      updatedAt: new Date(),
    };
  }

  async activate(id: string) {
    return {
      id,
      email: 'mock@example.com',
      isActive: true,
      updatedAt: new Date(),
    };
  }

  async getUserStats() {
    return {
      totalUsers: 0,
      activeUsers: 0,
      verifiedUsers: 0,
      usersByRole: {},
      recentRegistrations: 0,
    };
  }

  async updateProfile(userId: string, updateData: any) {
    try {
      // Prepare update data
      const updateFields: any = {
        ...updateData,
      };

      // Convert arrays to JSON strings for storage
      if (updateData.certifications) {
        updateFields.certifications = JSON.stringify(updateData.certifications);
      }
      if (updateData.specializations) {
        updateFields.specializations = JSON.stringify(updateData.specializations);
      }

      const updatedUser = await (this.prisma as any).user.update({
        where: { id: userId },
        data: updateFields,
        select: {
          id: true,
          email: true,
          role: true,
          walletAddress: true,
          verificationStatus: true,
          verificationLevel: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
          companyName: true,
          contactPerson: true,
          phoneNumber: true,
          address: true,
          country: true,
          website: true,
          description: true,
          certifications: true,
          specializations: true,
          auditExperience: true,
          projectsCompleted: true,
          creditsRetired: true,
          identityDocument: true,
          businessLicense: true,
          taxCertificate: true,
          bankStatement: true,
        },
      });

      // Parse JSON fields
      const parsedUser = {
        ...updatedUser,
        certifications: updatedUser.certifications ? JSON.parse(updatedUser.certifications) : [],
        specializations: updatedUser.specializations ? JSON.parse(updatedUser.specializations) : [],
      };

      return parsedUser;
    } catch (error) {
      this.logger.error('Error updating user profile:', error);
      throw error;
    }
  }

  async uploadDocument(userId: string, documentType: string, file: Express.Multer.File) {
    try {
      // In a real implementation, you would upload the file to a storage service
      // For now, we'll just store the filename
      const documentUrl = `/uploads/documents/${file.filename}`;
      
      const updateFields: any = {};
      switch (documentType) {
        case 'identity':
          updateFields.identityDocument = documentUrl;
          break;
        case 'business_license':
          updateFields.businessLicense = documentUrl;
          break;
        case 'tax_certificate':
          updateFields.taxCertificate = documentUrl;
          break;
        case 'bank_statement':
          updateFields.bankStatement = documentUrl;
          break;
        default:
          throw new Error('Invalid document type');
      }

      const updatedUser = await (this.prisma as any).user.update({
        where: { id: userId },
        data: updateFields,
        select: {
          id: true,
          email: true,
          identityDocument: true,
          businessLicense: true,
          taxCertificate: true,
          bankStatement: true,
        },
      });

      return {
        documentType,
        documentUrl,
        user: updatedUser,
      };
    } catch (error) {
      this.logger.error('Error uploading document:', error);
      throw error;
    }
  }
}