"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("./prisma/prisma.module");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const audits_module_1 = require("./audits/audits.module");
const registry_module_1 = require("./registry/registry.module");
const marketplace_module_1 = require("./marketplace/marketplace.module");
const verification_module_1 = require("./verification/verification.module");
const tokenization_module_1 = require("./tokenization/tokenization.module");
const emissions_module_1 = require("./emissions/emissions.module");
const retirement_module_1 = require("./retirement/retirement.module");
const certificates_module_1 = require("./certificates/certificates.module");
const blockchain_module_1 = require("./blockchain/blockchain.module");
const storage_module_1 = require("./storage/storage.module");
const notifications_module_1 = require("./notifications/notifications.module");
const health_controller_1 = require("./health/health.controller");
const users_controller_1 = require("./users/users.controller");
const registry_controller_1 = require("./registry/registry.controller");
const marketplace_controller_1 = require("./marketplace/marketplace.controller");
const verification_controller_1 = require("./verification/verification.controller");
const tokenization_controller_1 = require("./tokenization/tokenization.controller");
const emissions_controller_1 = require("./emissions/emissions.controller");
const retirement_controller_1 = require("./retirement/retirement.controller");
const audits_controller_1 = require("./audits/audits.controller");
const certificates_controller_1 = require("./certificates/certificates.controller");
const registry_service_1 = require("./registry/registry.service");
const marketplace_service_1 = require("./marketplace/marketplace.service");
const verification_service_1 = require("./verification/verification.service");
const tokenization_service_1 = require("./tokenization/tokenization.service");
const emissions_service_1 = require("./emissions/emissions.service");
const retirement_service_1 = require("./retirement/retirement.service");
const audits_service_1 = require("./audits/audits.service");
const certificates_service_1 = require("./certificates/certificates.service");
const blockchain_service_1 = require("./blockchain/blockchain.service");
const blockchain_test_controller_1 = require("./blockchain/blockchain-test.controller");
const storage_service_1 = require("./storage/storage.service");
const notifications_service_1 = require("./notifications/notifications.service");
const configuration_1 = require("./config/configuration");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: [configuration_1.default],
                envFilePath: ['.env.local', '.env'],
                cache: true,
            }),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            audits_module_1.AuditsModule,
            registry_module_1.RegistryModule,
            marketplace_module_1.MarketplaceModule,
            verification_module_1.VerificationModule,
            tokenization_module_1.TokenizationModule,
            emissions_module_1.EmissionsModule,
            retirement_module_1.RetirementModule,
            certificates_module_1.CertificatesModule,
            blockchain_module_1.BlockchainModule,
            storage_module_1.StorageModule,
            notifications_module_1.NotificationsModule,
        ],
        controllers: [
            health_controller_1.HealthController,
            users_controller_1.UsersController,
            registry_controller_1.RegistryController,
            marketplace_controller_1.MarketplaceController,
            verification_controller_1.VerificationController,
            tokenization_controller_1.TokenizationController,
            emissions_controller_1.EmissionsController,
            retirement_controller_1.RetirementController,
            audits_controller_1.AuditsController,
            certificates_controller_1.CertificatesController,
            blockchain_test_controller_1.BlockchainTestController,
        ],
        providers: [
            registry_service_1.RegistryService,
            marketplace_service_1.MarketplaceService,
            verification_service_1.VerificationService,
            tokenization_service_1.TokenizationService,
            emissions_service_1.EmissionsService,
            retirement_service_1.RetirementService,
            audits_service_1.AuditsService,
            certificates_service_1.CertificatesService,
            blockchain_service_1.BlockchainService,
            storage_service_1.StorageService,
            notifications_service_1.NotificationsService,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map