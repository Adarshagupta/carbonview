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
exports.RequestTokenizationDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class RequestTokenizationDto {
}
exports.RequestTokenizationDto = RequestTokenizationDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Registry project ID', example: 'uuid' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RequestTokenizationDto.prototype, "registryProjectId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Number of credits to tokenize', example: 50000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], RequestTokenizationDto.prototype, "quantityToTokenize", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Registry credit serial numbers', type: [String] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], RequestTokenizationDto.prototype, "registryCreditSerialNumbers", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Recipient wallet address', example: '0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RequestTokenizationDto.prototype, "recipientAddress", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Additional metadata', required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], RequestTokenizationDto.prototype, "metadata", void 0);
//# sourceMappingURL=request-tokenization.dto.js.map