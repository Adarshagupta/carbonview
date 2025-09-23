import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// Modules
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AuditsModule } from './audits/audits.module';
import { RegistryModule } from './registry/registry.module';
import { MarketplaceModule } from './marketplace/marketplace.module';
import { VerificationModule } from './verification/verification.module';
import { TokenizationModule } from './tokenization/tokenization.module';
import { EmissionsModule } from './emissions/emissions.module';
import { RetirementModule } from './retirement/retirement.module';
import { CertificatesModule } from './certificates/certificates.module';
import { BlockchainModule } from './blockchain/blockchain.module';
import { StorageModule } from './storage/storage.module';
import { NotificationsModule } from './notifications/notifications.module';

// Controllers
import { HealthController } from './health/health.controller';
import { UsersController } from './users/users.controller';
import { RegistryController } from './registry/registry.controller';
import { MarketplaceController } from './marketplace/marketplace.controller';
import { VerificationController } from './verification/verification.controller';
import { TokenizationController } from './tokenization/tokenization.controller';
import { EmissionsController } from './emissions/emissions.controller';
import { RetirementController } from './retirement/retirement.controller';
import { AuditsController } from './audits/audits.controller';
import { CertificatesController } from './certificates/certificates.controller';

// Services
import { RegistryService } from './registry/registry.service';
import { MarketplaceService } from './marketplace/marketplace.service';
import { VerificationService } from './verification/verification.service';
import { TokenizationService } from './tokenization/tokenization.service';
import { EmissionsService } from './emissions/emissions.service';
import { RetirementService } from './retirement/retirement.service';
import { AuditsService } from './audits/audits.service';
import { CertificatesService } from './certificates/certificates.service';
import { BlockchainService } from './blockchain/blockchain.service';
import { BlockchainTestController } from './blockchain/blockchain-test.controller';
import { StorageService } from './storage/storage.service';
import { NotificationsService } from './notifications/notifications.service';

// Configuration
import configuration from './config/configuration';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: ['.env.local', '.env'],
      cache: true,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    AuditsModule,
    RegistryModule,
    MarketplaceModule,
    VerificationModule,
    TokenizationModule,
    EmissionsModule,
    RetirementModule,
    CertificatesModule,
    BlockchainModule,
    StorageModule,
    NotificationsModule,
  ],
  controllers: [
    HealthController,
    UsersController,
    RegistryController,
    MarketplaceController,
    VerificationController,
    TokenizationController,
    EmissionsController,
    RetirementController,
    AuditsController,
    CertificatesController,
    BlockchainTestController,
  ],
  providers: [
    RegistryService,
    MarketplaceService,
    VerificationService,
    TokenizationService,
    EmissionsService,
    RetirementService,
    AuditsService,
    CertificatesService,
    BlockchainService,
    StorageService,
    NotificationsService,
  ],
})
export class AppModule {}