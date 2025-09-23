"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VerificationController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_express_1 = require("@nestjs/platform-express");
const verification_service_1 = require("./verification.service");
let VerificationController = class VerificationController {
    constructor(verificationService) {
        this.verificationService = verificationService;
    }
    async submitIdentityVerification(body, files) {
        const result = await this.verificationService.submitIdentityVerification('mock-user-id', files);
        return {
            success: true,
            message: 'Verification endpoint is working',
            data: result,
        };
    }
    async submitBusinessVerification(businessData) {
        const result = await this.verificationService.submitBusinessVerification('mock-user-id', businessData);
        return {
            success: true,
            message: 'Verification endpoint is working',
            data: result,
        };
    }
    async getVerificationStatus() {
        const result = await this.verificationService.getVerificationStatus('mock-user-id');
        return {
            success: true,
            message: 'Verification endpoint is working',
            data: result,
        };
    }
    async getVerificationStats() {
        const result = await this.verificationService.getVerificationStats();
        return {
            success: true,
            data: result,
        };
    }
};
exports.VerificationController = VerificationController;
__decorate([
    (0, common_1.Post)('identity'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('documents', 5)),
    (0, swagger_1.ApiOperation)({
        summary: 'Submit identity verification',
        description: 'Submit identity documents for KYC verification',
    }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
        description: 'Identity verification submitted successfully',
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Array]),
    __metadata("design:returntype", Promise)
], VerificationController.prototype, "submitIdentityVerification", null);
__decorate([
    (0, common_1.Post)('business'),
    (0, swagger_1.ApiOperation)({
        summary: 'Submit business verification',
        description: 'Submit business information for KYB verification',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
        description: 'Business verification submitted successfully',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VerificationController.prototype, "submitBusinessVerification", null);
__decorate([
    (0, common_1.Get)('status'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get verification status',
        description: 'Get current verification status for the user',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Verification status retrieved successfully',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], VerificationController.prototype, "getVerificationStatus", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get verification statistics',
        description: 'Retrieve verification statistics and metrics',
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.OK,
        description: 'Verification statistics retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        totalVerifications: { type: 'number', example: 150 },
                        pendingVerifications: { type: 'number', example: 25 },
                        completedVerifications: { type: 'number', example: 125 },
                        verificationsByLevel: {
                            type: 'object',
                            properties: {
                                BASIC: { type: 'number', example: 75 },
                                ENHANCED: { type: 'number', example: 50 },
                                PREMIUM: { type: 'number', example: 25 },
                            },
                        },
                        averageProcessingTime: { type: 'number', example: 2.5 },
                    },
                },
            },
        },
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], VerificationController.prototype, "getVerificationStats", null);
exports.VerificationController = VerificationController = __decorate([
    (0, swagger_1.ApiTags)('Verification'),
    (0, common_1.Controller)('verification'),
    __metadata("design:paramtypes", [verification_service_1.VerificationService])
], VerificationController);
//# sourceMappingURL=verification.controller.js.map