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
exports.RequestRetirementDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class RequestRetirementDto {
}
exports.RequestRetirementDto = RequestRetirementDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Tokenized credit ID to retire', example: 'tkn_xyz789' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RequestRetirementDto.prototype, "tokenizedCreditId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Number of credits to retire', example: 1000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], RequestRetirementDto.prototype, "creditsToRetire", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Emissions report ID (if offsetting specific emissions)', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RequestRetirementDto.prototype, "emissionsReportId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Reason for retirement',
        example: 'Offsetting company emissions for Q4 2024'
    }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RequestRetirementDto.prototype, "retirementReason", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Detailed justification for retirement',
        required: false,
        example: 'Retiring credits to offset 1000 tCO2e of Scope 1 and 2 emissions from our manufacturing operations'
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RequestRetirementDto.prototype, "retirementJustification", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Supporting document names',
        type: [String],
        example: ['emissions-report-2024-q4.pdf', 'verification-statement.pdf']
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], RequestRetirementDto.prototype, "supportingDocuments", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Additional metadata', required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], RequestRetirementDto.prototype, "metadata", void 0);
//# sourceMappingURL=request-retirement.dto.js.map