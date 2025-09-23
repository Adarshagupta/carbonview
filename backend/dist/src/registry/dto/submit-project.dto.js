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
exports.SubmitProjectDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const types_1 = require("../../types");
class LocationDto {
}
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Country', example: 'India' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LocationDto.prototype, "country", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'State/Province', example: 'Maharashtra' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LocationDto.prototype, "state", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Coordinates', example: { lat: 19.0760, lng: 72.8777 } }),
    __metadata("design:type", Object)
], LocationDto.prototype, "coordinates", void 0);
class SubmitProjectDto {
}
exports.SubmitProjectDto = SubmitProjectDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Project name', example: 'Solar Farm Maharashtra' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitProjectDto.prototype, "projectName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Project type', enum: types_1.ProjectType }),
    (0, class_validator_1.IsEnum)(types_1.ProjectType),
    __metadata("design:type", String)
], SubmitProjectDto.prototype, "projectType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Registry type', enum: types_1.RegistryType }),
    (0, class_validator_1.IsEnum)(types_1.RegistryType),
    __metadata("design:type", String)
], SubmitProjectDto.prototype, "registryType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Registry project ID', example: 'VCS-001-2024' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitProjectDto.prototype, "registryProjectId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total credits issued', example: 150000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], SubmitProjectDto.prototype, "totalCreditsIssued", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Vintage year', example: 2024 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], SubmitProjectDto.prototype, "vintageYear", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Issuance date', example: '2024-01-15' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitProjectDto.prototype, "issuanceDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Methodology', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitProjectDto.prototype, "methodology", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Project description', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitProjectDto.prototype, "projectDescription", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Location details', type: LocationDto }),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => LocationDto),
    __metadata("design:type", LocationDto)
], SubmitProjectDto.prototype, "location", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Document file names', type: [String] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], SubmitProjectDto.prototype, "documentNames", void 0);
//# sourceMappingURL=submit-project.dto.js.map