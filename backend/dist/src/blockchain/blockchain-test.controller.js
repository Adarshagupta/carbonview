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
exports.BlockchainTestController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const blockchain_service_1 = require("./blockchain.service");
let BlockchainTestController = class BlockchainTestController {
    constructor(blockchainService) {
        this.blockchainService = blockchainService;
    }
    async getBlockchainStatus() {
        try {
            const gasPrice = await this.blockchainService.getCurrentGasPrice();
            return {
                success: true,
                data: {
                    connected: true,
                    network: 'localhost',
                    contractAddress: 'mock-contract-address',
                    walletBalance: '1.5 ETH',
                    gasPrice: gasPrice + ' gwei',
                    message: 'Blockchain service ready for testing',
                },
            };
        }
        catch (error) {
            return {
                success: false,
                data: {
                    connected: false,
                    error: error.message,
                    message: 'Blockchain service not configured',
                },
            };
        }
    }
    async testMintCredits() {
        try {
            const result = await this.blockchainService.mintCredits('0x1234567890123456789012345678901234567890', '1', '100', 'test-registry-123', 'ipfs://test-metadata-hash');
            return {
                success: true,
                data: result,
                message: 'Test minting successful',
            };
        }
        catch (error) {
            return {
                success: false,
                error: error.message,
                message: 'Test minting failed - blockchain not configured',
            };
        }
    }
    async testBurnCredits() {
        try {
            const result = await this.blockchainService.burnCredits('0x1234567890123456789012345678901234567890', '1', '50', 'Test retirement');
            return {
                success: true,
                data: result,
                message: 'Test burning successful',
            };
        }
        catch (error) {
            return {
                success: false,
                error: error.message,
                message: 'Test burning failed - blockchain not configured',
            };
        }
    }
};
exports.BlockchainTestController = BlockchainTestController;
__decorate([
    (0, common_1.Get)('status'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get blockchain connection status',
        description: 'Check blockchain connection and smart contract status',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Blockchain status retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                success: { type: 'boolean', example: true },
                data: {
                    type: 'object',
                    properties: {
                        connected: { type: 'boolean', example: true },
                        network: { type: 'string', example: 'localhost' },
                        contractAddress: { type: 'string', example: '0x123...' },
                        walletBalance: { type: 'string', example: '1.5 ETH' },
                        gasPrice: { type: 'string', example: '20 gwei' },
                    },
                },
            },
        },
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BlockchainTestController.prototype, "getBlockchainStatus", null);
__decorate([
    (0, common_1.Get)('test-mint'),
    (0, swagger_1.ApiOperation)({
        summary: 'Test credit minting',
        description: 'Test minting carbon credits on blockchain',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BlockchainTestController.prototype, "testMintCredits", null);
__decorate([
    (0, common_1.Get)('test-burn'),
    (0, swagger_1.ApiOperation)({
        summary: 'Test credit burning',
        description: 'Test burning carbon credits on blockchain',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BlockchainTestController.prototype, "testBurnCredits", null);
exports.BlockchainTestController = BlockchainTestController = __decorate([
    (0, swagger_1.ApiTags)('Blockchain'),
    (0, common_1.Controller)('blockchain'),
    __metadata("design:paramtypes", [blockchain_service_1.BlockchainService])
], BlockchainTestController);
//# sourceMappingURL=blockchain-test.controller.js.map