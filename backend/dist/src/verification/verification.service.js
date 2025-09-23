"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VerificationService = void 0;
const common_1 = require("@nestjs/common");
let VerificationService = class VerificationService {
    async submitIdentityVerification(userId, documents) {
        return {
            id: 'mock-verification-id',
            userId,
            status: 'SUBMITTED',
            message: 'Verification service ready - database integration pending',
        };
    }
    async submitBusinessVerification(userId, businessData) {
        return {
            id: 'mock-business-verification-id',
            userId,
            status: 'SUBMITTED',
            message: 'Verification service ready - database integration pending',
        };
    }
    async getVerificationStatus(userId) {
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
            averageProcessingTime: 2.5,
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
};
exports.VerificationService = VerificationService;
exports.VerificationService = VerificationService = __decorate([
    (0, common_1.Injectable)()
], VerificationService);
//# sourceMappingURL=verification.service.js.map