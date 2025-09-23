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
exports.CalculateEmissionsDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const create_emissions_report_dto_1 = require("./create-emissions-report.dto");
class CalculateEmissionsDto {
}
exports.CalculateEmissionsDto = CalculateEmissionsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Activity type', enum: create_emissions_report_dto_1.ActivityType }),
    (0, class_validator_1.IsEnum)(create_emissions_report_dto_1.ActivityType),
    __metadata("design:type", String)
], CalculateEmissionsDto.prototype, "activityType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Emission scope', enum: create_emissions_report_dto_1.EmissionScope }),
    (0, class_validator_1.IsEnum)(create_emissions_report_dto_1.EmissionScope),
    __metadata("design:type", String)
], CalculateEmissionsDto.prototype, "scope", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Activity amount/quantity', example: 12500 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CalculateEmissionsDto.prototype, "quantity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Unit of measurement', example: 'kWh' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CalculateEmissionsDto.prototype, "unit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Country/region for emission factors', example: 'US' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CalculateEmissionsDto.prototype, "country", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Specific fuel/energy type', required: false, example: 'Natural Gas' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CalculateEmissionsDto.prototype, "fuelType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Vehicle type for transportation', required: false, example: 'Passenger Car' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CalculateEmissionsDto.prototype, "vehicleType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Distance for transportation emissions', required: false, example: 1000 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CalculateEmissionsDto.prototype, "distance", void 0);
//# sourceMappingURL=calculate-emissions.dto.js.map