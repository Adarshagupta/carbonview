import { Injectable } from '@nestjs/common';

@Injectable()
export class VerificationService {
  async submitIdentityVerification(userId: string, documents: any[]) {
    return {
      id: 'mock-verification-id',
      userId,
      status: 'SUBMITTED',
      message: 'Verification service ready - database integration pending',
    };
  }

  async submitBusinessVerification(userId: string, businessData: any) {
    return {
      id: 'mock-business-verification-id',
      userId,
      status: 'SUBMITTED',
      message: 'Verification service ready - database integration pending',
    };
  }

  async getVerificationStatus(userId: string) {
    return {
      identityVerification: 'PENDING',
      businessVerification: 'PENDING',
      overallStatus: 'UNVERIFIED',
      message: 'Verification service ready - database integration pending',
    };
  }

  async getVerificationStats() {
    return {
      totalVerifications: 150,
      pendingVerifications: 25,
      completedVerifications: 125,
      verificationsByLevel: {
        BASIC: 75,
        ENHANCED: 50,
        PREMIUM: 25,
      },
      verificationsByStatus: {
        PENDING: 25,
        VERIFIED: 100,
        REJECTED: 20,
        SUSPENDED: 5,
      },
      averageProcessingTime: 2.5, // days
      recentActivity: [
        {
          id: '1',
          type: 'IDENTITY_VERIFICATION',
          status: 'COMPLETED',
          date: new Date(),
          userEmail: 'user@example.com',
        },
        {
          id: '2',
          type: 'BUSINESS_VERIFICATION',
          status: 'PENDING',
          date: new Date(),
          userEmail: 'business@example.com',
        },
      ],
    };
  }
}
