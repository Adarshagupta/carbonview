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
exports.SubmitAuditFindingsDto = exports.FindingSeverity = exports.AuditDecision = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
var AuditDecision;
(function (AuditDecision) {
    AuditDecision["APPROVED"] = "APPROVED";
    AuditDecision["APPROVED_WITH_CONDITIONS"] = "APPROVED_WITH_CONDITIONS";
    AuditDecision["REJECTED"] = "REJECTED";
    AuditDecision["REQUIRES_CORRECTIONS"] = "REQUIRES_CORRECTIONS";
    AuditDecision["ESCALATED"] = "ESCALATED";
})(AuditDecision || (exports.AuditDecision = AuditDecision = {}));
var FindingSeverity;
(function (FindingSeverity) {
    FindingSeverity["CRITICAL"] = "CRITICAL";
    FindingSeverity["HIGH"] = "HIGH";
    FindingSeverity["MEDIUM"] = "MEDIUM";
    FindingSeverity["LOW"] = "LOW";
    FindingSeverity["INFORMATIONAL"] = "INFORMATIONAL";
})(FindingSeverity || (exports.FindingSeverity = FindingSeverity = {}));
class AuditFindingDto {
}
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Finding title', example: 'Missing Verification Document' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuditFindingDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Detailed finding description' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuditFindingDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Finding severity', enum: FindingSeverity }),
    (0, class_validator_1.IsEnum)(FindingSeverity),
    __metadata("design:type", String)
], AuditFindingDto.prototype, "severity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Related audit criterion', example: 'Document Completeness' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuditFindingDto.prototype, "relatedCriterion", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Evidence/proof of finding', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuditFindingDto.prototype, "evidence", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Recommended action', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuditFindingDto.prototype, "recommendedAction", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Due date for correction', required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AuditFindingDto.prototype, "correctionDueDate", void 0);
class AuditCriterionResultDto {
}
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Criterion name', example: 'Document Completeness' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuditCriterionResultDto.prototype, "criterion", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Pass/fail result', example: true }),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], AuditCriterionResultDto.prototype, "passed", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Score (0-10)', example: 8.5 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AuditCriterionResultDto.prototype, "score", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Auditor comments', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuditCriterionResultDto.prototype, "comments", void 0);
class SubmitAuditFindingsDto {
}
exports.SubmitAuditFindingsDto = SubmitAuditFindingsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Overall audit decision', enum: AuditDecision }),
    (0, class_validator_1.IsEnum)(AuditDecision),
    __metadata("design:type", String)
], SubmitAuditFindingsDto.prototype, "decision", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Overall audit score (0-100)', example: 85.5 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], SubmitAuditFindingsDto.prototype, "overallScore", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Executive summary of audit', example: 'Project meets all major requirements with minor documentation gaps' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitAuditFindingsDto.prototype, "executiveSummary", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Detailed audit findings', type: [AuditFindingDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => AuditFindingDto),
    __metadata("design:type", Array)
], SubmitAuditFindingsDto.prototype, "findings", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Criterion-by-criterion results', type: [AuditCriterionResultDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => AuditCriterionResultDto),
    __metadata("design:type", Array)
], SubmitAuditFindingsDto.prototype, "criterionResults", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Conditions for approval (if applicable)', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], SubmitAuditFindingsDto.prototype, "approvalConditions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Required corrections (if applicable)', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], SubmitAuditFindingsDto.prototype, "requiredCorrections", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Recommendations for improvement', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], SubmitAuditFindingsDto.prototype, "recommendations", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Additional auditor notes', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitAuditFindingsDto.prototype, "additionalNotes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Supporting documents/evidence', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], SubmitAuditFindingsDto.prototype, "supportingDocuments", void 0);
//# sourceMappingURL=submit-audit-findings.dto.js.map