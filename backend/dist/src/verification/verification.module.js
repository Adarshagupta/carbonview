"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VerificationModule = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const config_1 = require("@nestjs/config");
const verification_controller_1 = require("./verification.controller");
const verification_service_1 = require("./verification.service");
const storage_module_1 = require("../storage/storage.module");
let VerificationModule = class VerificationModule {
};
exports.VerificationModule = VerificationModule;
exports.VerificationModule = VerificationModule = __decorate([
    (0, common_1.Module)({
        imports: [
            platform_express_1.MulterModule.registerAsync({
                imports: [config_1.ConfigModule],
                useFactory: async (configService) => ({
                    limits: {
                        fileSize: configService.get('fileUpload.maxFileSize'),
                    },
                    fileFilter: (req, file, cb) => {
                        const allowedTypes = configService.get('fileUpload.allowedFileTypes');
                        const fileExtension = file.originalname.split('.').pop()?.toLowerCase();
                        if (allowedTypes.includes(fileExtension)) {
                            cb(null, true);
                        }
                        else {
                            cb(new Error('Invalid file type'), false);
                        }
                    },
                }),
                inject: [config_1.ConfigService],
            }),
            storage_module_1.StorageModule,
        ],
        controllers: [verification_controller_1.VerificationController],
        providers: [verification_service_1.VerificationService],
        exports: [verification_service_1.VerificationService],
    })
], VerificationModule);
//# sourceMappingURL=verification.module.js.map