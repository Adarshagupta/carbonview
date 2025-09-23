import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { CertificatesController } from './certificates.controller';
import { CertificatesService } from './certificates.service';
import { StorageModule } from '../storage/storage.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    ConfigModule,
    StorageModule,
    NotificationsModule,
  ],
  controllers: [CertificatesController],
  providers: [CertificatesService],
  exports: [CertificatesService],
})
export class CertificatesModule {}
