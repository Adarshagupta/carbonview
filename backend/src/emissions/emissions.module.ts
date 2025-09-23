import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { EmissionsController } from './emissions.controller';
import { EmissionsService } from './emissions.service';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [
    MulterModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        limits: {
          fileSize: configService.get<number>('fileUpload.maxFileSize'),
        },
      }),
      inject: [ConfigService],
    }),
    StorageModule,
  ],
  controllers: [EmissionsController],
  providers: [EmissionsService],
  exports: [EmissionsService],
})
export class EmissionsModule {}
