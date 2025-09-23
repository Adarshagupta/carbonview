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
exports.PlaceBidDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class PlaceBidDto {
}
exports.PlaceBidDto = PlaceBidDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Bid amount per credit', example: 27.50 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], PlaceBidDto.prototype, "bidAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Quantity to bid for', example: 500 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], PlaceBidDto.prototype, "quantity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Maximum auto-bid amount', example: 30.00, required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], PlaceBidDto.prototype, "maxAutoBid", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Bid notes or conditions', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PlaceBidDto.prototype, "bidNotes", void 0);
//# sourceMappingURL=place-bid.dto.js.map