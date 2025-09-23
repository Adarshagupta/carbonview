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
var StorageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let StorageService = StorageService_1 = class StorageService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(StorageService_1.name);
        this.logger.log('✅ Storage service initialized');
    }
    async uploadFile(file, metadata) {
        try {
            const mockHash = `Qm${Buffer.from(file.originalname + Date.now()).toString('base64').substring(0, 44)}`;
            const gatewayUrl = this.configService.get('ipfs.gatewayUrl', 'https://ipfs.io/ipfs/');
            const url = `${gatewayUrl}${mockHash}`;
            this.logger.log(`File uploaded (simulated): ${mockHash}`);
            return {
                hash: mockHash,
                url,
            };
        }
        catch (error) {
            this.logger.error('Error uploading file:', error);
            throw error;
        }
    }
    async uploadJSON(data, filename) {
        try {
            const mockHash = `Qm${Buffer.from(JSON.stringify(data) + Date.now()).toString('base64').substring(0, 44)}`;
            const gatewayUrl = this.configService.get('ipfs.gatewayUrl', 'https://ipfs.io/ipfs/');
            const url = `${gatewayUrl}${mockHash}`;
            this.logger.log(`JSON uploaded (simulated): ${mockHash}`);
            return {
                hash: mockHash,
                url,
            };
        }
        catch (error) {
            this.logger.error('Error uploading JSON:', error);
            throw error;
        }
    }
    async getFile(hash) {
        try {
            const gatewayUrl = this.configService.get('ipfs.gatewayUrl', 'https://ipfs.io/ipfs/');
            const url = `${gatewayUrl}${hash}`;
            return { url, hash };
        }
        catch (error) {
            this.logger.error('Error retrieving file:', error);
            throw error;
        }
    }
    async unpinFile(hash) {
        try {
            this.logger.log(`File unpinned (simulated): ${hash}`);
        }
        catch (error) {
            this.logger.error('Error unpinning file:', error);
            throw error;
        }
    }
    async listPinnedFiles() {
        try {
            return { files: [] };
        }
        catch (error) {
            this.logger.error('Error listing pinned files:', error);
            throw error;
        }
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = StorageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], StorageService);
//# sourceMappingURL=storage.service.js.map