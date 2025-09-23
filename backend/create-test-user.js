import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createTestUser() {
  try {
    // Hash password
    const passwordHash = await bcrypt.hash('SecurePass123!', 12);
    
    // Create test user
    const user = await prisma.user.create({
      data: {
        email: 'developer@example.com',
        passwordHash,
        role: 'PROJECT_DEVELOPER',
        verificationStatus: 'VERIFIED',
        verificationLevel: 'ENHANCED',
        walletAddress: '0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1',
      },
    });
    
    console.log('Test user created:', user);
  } catch (error) {
    console.error('Error creating test user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUser();
