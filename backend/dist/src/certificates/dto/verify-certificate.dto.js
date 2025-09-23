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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateCertificateStatusDto = exports.VerifyCertificateDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class VerifyCertificateDto {
}
exports.VerifyCertificateDto = VerifyCertificateDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Certificate number or hash for verification', example: 'CERT-2024-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], VerifyCertificateDto.prototype, "certificateIdentifier", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Additional verification context', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], VerifyCertificateDto.prototype, "verificationContext", void 0);
class UpdateCertificateStatusDto {
}
exports.UpdateCertificateStatusDto = UpdateCertificateStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'New certificate status', enum: ['ISSUED', 'VERIFIED', 'REVOKED', 'EXPIRED'] }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCertificateStatusDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Reason for status change', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCertificateStatusDto.prototype, "reason", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Updated by user ID', example: 'admin-uuid' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCertificateStatusDto.prototype, "updatedBy", void 0);
//# sourceMappingURL=verify-certificate.dto.js.map