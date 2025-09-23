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
exports.CreateEmissionsReportDto = exports.ActivityType = exports.EmissionScope = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
var EmissionScope;
(function (EmissionScope) {
    EmissionScope["SCOPE_1"] = "SCOPE_1";
    EmissionScope["SCOPE_2"] = "SCOPE_2";
    EmissionScope["SCOPE_3"] = "SCOPE_3";
})(EmissionScope || (exports.EmissionScope = EmissionScope = {}));
var ActivityType;
(function (ActivityType) {
    ActivityType["ELECTRICITY_CONSUMPTION"] = "ELECTRICITY_CONSUMPTION";
    ActivityType["FUEL_COMBUSTION"] = "FUEL_COMBUSTION";
    ActivityType["TRANSPORTATION"] = "TRANSPORTATION";
    ActivityType["INDUSTRIAL_PROCESSES"] = "INDUSTRIAL_PROCESSES";
    ActivityType["WASTE_MANAGEMENT"] = "WASTE_MANAGEMENT";
    ActivityType["BUSINESS_TRAVEL"] = "BUSINESS_TRAVEL";
    ActivityType["EMPLOYEE_COMMUTING"] = "EMPLOYEE_COMMUTING";
    ActivityType["SUPPLY_CHAIN"] = "SUPPLY_CHAIN";
})(ActivityType || (exports.ActivityType = ActivityType = {}));
class ActivityDataDto {
}
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Activity type', enum: ActivityType }),
    (0, class_validator_1.IsEnum)(ActivityType),
    __metadata("design:type", String)
], ActivityDataDto.prototype, "activityType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Emission scope', enum: EmissionScope }),
    (0, class_validator_1.IsEnum)(EmissionScope),
    __metadata("design:type", String)
], ActivityDataDto.prototype, "scope", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Activity amount/quantity', example: 12500 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ActivityDataDto.prototype, "quantity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Unit of measurement', example: 'kWh' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ActivityDataDto.prototype, "unit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Emission factor used', example: 0.5 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ActivityDataDto.prototype, "emissionFactor", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Emission factor unit', example: 'kg CO2e/kWh' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ActivityDataDto.prototype, "emissionFactorUnit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Calculated emissions for this activity', example: 6250 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ActivityDataDto.prototype, "calculatedEmissions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Additional notes', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ActivityDataDto.prototype, "notes", void 0);
class CreateEmissionsReportDto {
}
exports.CreateEmissionsReportDto = CreateEmissionsReportDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Reporting period start date', example: '2024-01-01' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateEmissionsReportDto.prototype, "reportingPeriodStart", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Reporting period end date', example: '2024-12-31' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateEmissionsReportDto.prototype, "reportingPeriodEnd", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Scope 1 total emissions (tCO2e)', example: 1250.5 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateEmissionsReportDto.prototype, "scope1Emissions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Scope 2 total emissions (tCO2e)', example: 2340.8 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateEmissionsReportDto.prototype, "scope2Emissions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Scope 3 total emissions (tCO2e)', required: false, example: 5670.2 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateEmissionsReportDto.prototype, "scope3Emissions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total emissions (tCO2e)', example: 9261.5 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateEmissionsReportDto.prototype, "totalEmissions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Calculation methodology used', example: 'GHG Protocol Corporate Standard' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateEmissionsReportDto.prototype, "calculationMethodology", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Activity data breakdown', type: [ActivityDataDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ActivityDataDto),
    __metadata("design:type", Array)
], CreateEmissionsReportDto.prototype, "activityData", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Supporting document names', type: [String] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateEmissionsReportDto.prototype, "supportingDocuments", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Additional metadata', required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], CreateEmissionsReportDto.prototype, "metadata", void 0);
//# sourceMappingURL=create-emissions-report.dto.js.map