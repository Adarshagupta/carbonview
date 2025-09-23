import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: any) {
    try {
      const normalizedEmail = (registerDto.email || '').trim().toLowerCase();
      // Check if user already exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }

      // Hash password
      const saltRounds = this.configService.get('security.bcryptSaltRounds', 12);
      const passwordHash = await bcrypt.hash(registerDto.password, saltRounds);

      // Create user
      const user = await this.prisma.user.create({
        data: {
          email: normalizedEmail,
          passwordHash,
          role: registerDto.role || 'PROJECT_DEVELOPER',
          verificationStatus: 'UNVERIFIED',
          verificationLevel: 'BASIC',
        },
        select: {
          id: true,
          email: true,
          role: true,
          verificationStatus: true,
          verificationLevel: true,
          walletAddress: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      // Generate JWT tokens
      const payload = { sub: user.id, email: user.email, role: user.role };
      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, { 
        expiresIn: this.configService.get('jwt.refreshExpiresIn', '30d') 
      });

      return {
        user,
        accessToken,
        refreshToken,
        message: 'User registered successfully',
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new Error('Registration failed: ' + error.message);
    }
  }

  async login(loginDto: any) {
    try {
      const normalizedEmail = (loginDto.email || '').trim().toLowerCase();
      // Find user by email
      const user = await this.prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: {
          id: true,
          email: true,
          passwordHash: true,
          role: true,
          verificationStatus: true,
          verificationLevel: true,
          walletAddress: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      if (!user.isActive) {
        throw new UnauthorizedException('Account is deactivated');
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Update last login
      await this.prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      // Remove password hash from response
      const { passwordHash, ...userWithoutPassword } = user;

      // Generate JWT tokens
      const payload = { sub: user.id, email: user.email, role: user.role };
      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, { 
        expiresIn: this.configService.get('jwt.refreshExpiresIn', '30d') 
      });

      return {
        user: userWithoutPassword,
        accessToken,
        refreshToken,
        message: 'Login successful',
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new Error('Login failed: ' + error.message);
    }
  }

  async validateUser(email: string, password: string): Promise<any> {
    try {
      const normalizedEmail = (email || '').trim().toLowerCase();
      const user = await this.prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: {
          id: true,
          email: true,
          passwordHash: true,
          role: true,
          isActive: true,
        },
      });

      if (!user || !user.isActive) {
        return null;
      }

      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        return null;
      }

      return {
        id: user.id,
        email: user.email,
        role: user.role,
      };
    } catch (error) {
      return null;
    }
  }

  async refreshToken(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      const payload = { sub: user.id, email: user.email, role: user.role };
      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, { 
        expiresIn: this.configService.get('jwt.refreshExpiresIn', '30d') 
      });

      return {
        accessToken,
        refreshToken,
        message: 'Token refreshed successfully',
      };
    } catch (error) {
      throw new UnauthorizedException('Token refresh failed');
    }
  }

  async logout(userId: string) {
    // In a real implementation, you might want to blacklist the token
    // For now, we'll just return a success message
    return { 
      message: 'Logged out successfully',
    };
  }
}