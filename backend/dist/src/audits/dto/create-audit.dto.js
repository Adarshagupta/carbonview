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
exports.CreateAuditDto = exports.AuditPriority = exports.AuditType = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
var AuditType;
(function (AuditType) {
    AuditType["PROJECT_VALIDATION"] = "PROJECT_VALIDATION";
    AuditType["EMISSIONS_VERIFICATION"] = "EMISSIONS_VERIFICATION";
    AuditType["RETIREMENT_REVIEW"] = "RETIREMENT_REVIEW";
    AuditType["TOKENIZATION_AUDIT"] = "TOKENIZATION_AUDIT";
    AuditType["COMPLIANCE_AUDIT"] = "COMPLIANCE_AUDIT";
    AuditType["FINANCIAL_AUDIT"] = "FINANCIAL_AUDIT";
})(AuditType || (exports.AuditType = AuditType = {}));
var AuditPriority;
(function (AuditPriority) {
    AuditPriority["LOW"] = "LOW";
    AuditPriority["MEDIUM"] = "MEDIUM";
    AuditPriority["HIGH"] = "HIGH";
    AuditPriority["URGENT"] = "URGENT";
})(AuditPriority || (exports.AuditPriority = AuditPriority = {}));
class AuditCriteriaDto {
}
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Audit criterion name', example: 'Document Completeness' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuditCriteriaDto.prototype, "criterion", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Criterion description', example: 'All required documents are present and valid' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuditCriteriaDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Weight/importance (1-10)', example: 8 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AuditCriteriaDto.prototype, "weight", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Pass/fail requirement', example: true }),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], AuditCriteriaDto.prototype, "required", void 0);
class CreateAuditDto {
}
exports.CreateAuditDto = CreateAuditDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Audit type', enum: AuditType }),
    (0, class_validator_1.IsEnum)(AuditType),
    __metadata("design:type", String)
], CreateAuditDto.prototype, "auditType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Entity being audited (project, report, etc.)', example: 'proj_abc123' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAuditDto.prototype, "entityId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Entity type', example: 'PROJECT' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAuditDto.prototype, "entityType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Audit title', example: 'Solar Farm Project Validation' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAuditDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Detailed audit description', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAuditDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Audit priority', enum: AuditPriority }),
    (0, class_validator_1.IsEnum)(AuditPriority),
    __metadata("design:type", String)
], CreateAuditDto.prototype, "priority", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Requested completion date', example: '2024-12-31' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateAuditDto.prototype, "requestedCompletionDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Audit criteria/checklist', type: [AuditCriteriaDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => AuditCriteriaDto),
    __metadata("design:type", Array)
], CreateAuditDto.prototype, "auditCriteria", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Special instructions for auditor', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAuditDto.prototype, "specialInstructions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Additional metadata', required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], CreateAuditDto.prototype, "metadata", void 0);
//# sourceMappingURL=create-audit.dto.js.map