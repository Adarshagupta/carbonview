"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditsModule = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const config_1 = require("@nestjs/config");
const audits_controller_1 = require("./audits.controller");
const audits_service_1 = require("./audits.service");
const storage_module_1 = require("../storage/storage.module");
const notifications_module_1 = require("../notifications/notifications.module");
let AuditsModule = class AuditsModule {
};
exports.AuditsModule = AuditsModule;
exports.AuditsModule = AuditsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            platform_express_1.MulterModule.registerAsync({
                imports: [config_1.ConfigModule],
                useFactory: async (configService) => ({
                    limits: {
                        fileSize: configService.get('fileUpload.maxFileSize'),
                    },
                }),
                inject: [config_1.ConfigService],
            }),
            storage_module_1.StorageModule,
            notifications_module_1.NotificationsModule,
        ],
        controllers: [audits_controller_1.AuditsController],
        providers: [audits_service_1.AuditsService],
        exports: [audits_service_1.AuditsService],
    })
], AuditsModule);
//# sourceMappingURL=audits.module.js.map