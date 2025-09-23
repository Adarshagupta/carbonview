"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenizationModule = void 0;
const common_1 = require("@nestjs/common");
const tokenization_controller_1 = require("./tokenization.controller");
const tokenization_service_1 = require("./tokenization.service");
const blockchain_module_1 = require("../blockchain/blockchain.module");
const storage_module_1 = require("../storage/storage.module");
const prisma_module_1 = require("../prisma/prisma.module");
let TokenizationModule = class TokenizationModule {
};
exports.TokenizationModule = TokenizationModule;
exports.TokenizationModule = TokenizationModule = __decorate([
    (0, common_1.Module)({
        imports: [blockchain_module_1.BlockchainModule, storage_module_1.StorageModule, prisma_module_1.PrismaModule],
        controllers: [tokenization_controller_1.TokenizationController],
        providers: [tokenization_service_1.TokenizationService],
        exports: [tokenization_service_1.TokenizationService],
    })
], TokenizationModule);
//# sourceMappingURL=tokenization.module.js.map