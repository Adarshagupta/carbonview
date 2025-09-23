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
exports.CreateCertificateDto = exports.CertificateStatus = exports.CertificateType = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
var CertificateType;
(function (CertificateType) {
    CertificateType["PROJECT_VALIDATION"] = "PROJECT_VALIDATION";
    CertificateType["CREDIT_ISSUANCE"] = "CREDIT_ISSUANCE";
    CertificateType["TOKENIZATION"] = "TOKENIZATION";
    CertificateType["RETIREMENT"] = "RETIREMENT";
    CertificateType["EMISSIONS_VERIFICATION"] = "EMISSIONS_VERIFICATION";
    CertificateType["COMPLIANCE"] = "COMPLIANCE";
    CertificateType["AUDIT_COMPLETION"] = "AUDIT_COMPLETION";
})(CertificateType || (exports.CertificateType = CertificateType = {}));
var CertificateStatus;
(function (CertificateStatus) {
    CertificateStatus["DRAFT"] = "DRAFT";
    CertificateStatus["ISSUED"] = "ISSUED";
    CertificateStatus["VERIFIED"] = "VERIFIED";
    CertificateStatus["REVOKED"] = "REVOKED";
    CertificateStatus["EXPIRED"] = "EXPIRED";
})(CertificateStatus || (exports.CertificateStatus = CertificateStatus = {}));
class CertificateDataDto {
}
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Data field name', example: 'projectName' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CertificateDataDto.prototype, "field", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Data field value', example: 'Solar Farm Project Alpha' }),
    __metadata("design:type", Object)
], CertificateDataDto.prototype, "value", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Field display label', example: 'Project Name' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CertificateDataDto.prototype, "label", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Field verification status', required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CertificateDataDto.prototype, "verified", void 0);
class CreateCertificateDto {
}
exports.CreateCertificateDto = CreateCertificateDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Certificate type', enum: CertificateType }),
    (0, class_validator_1.IsEnum)(CertificateType),
    __metadata("design:type", String)
], CreateCertificateDto.prototype, "certificateType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Certificate title', example: 'Carbon Credit Retirement Certificate' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCertificateDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Entity ID this certificate is for', example: 'ret_abc123' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCertificateDto.prototype, "entityId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Entity type', example: 'RETIREMENT_REQUEST' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCertificateDto.prototype, "entityType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Recipient/holder of the certificate', example: 'company-uuid' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCertificateDto.prototype, "recipientId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Recipient name for display', example: 'Green Energy Corp' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCertificateDto.prototype, "recipientName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Credits/units covered by certificate', example: 1000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateCertificateDto.prototype, "creditsAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Certificate validity period in days', example: 365 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateCertificateDto.prototype, "validityPeriodDays", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Certificate data fields', type: [CertificateDataDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => CertificateDataDto),
    __metadata("design:type", Array)
], CreateCertificateDto.prototype, "certificateData", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Registry reference (if applicable)', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCertificateDto.prototype, "registryReference", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Blockchain transaction hash', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCertificateDto.prototype, "blockchainTxHash", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Issuing authority', example: 'Carbon Credit Marketplace Platform' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCertificateDto.prototype, "issuingAuthority", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Authorized signatory', example: 'Chief Verification Officer' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCertificateDto.prototype, "authorizedSignatory", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Additional metadata', required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], CreateCertificateDto.prototype, "metadata", void 0);
//# sourceMappingURL=create-certificate.dto.js.map