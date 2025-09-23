import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { VerificationController } from './verification.controller';
import { VerificationService } from './verification.service';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [
    MulterModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        limits: {
          fileSize: configService.get<number>('fileUpload.maxFileSize'),
        },
        fileFilter: (req, file, cb) => {
          const allowedTypes = configService.get<string[]>('fileUpload.allowedFileTypes');
          const fileExtension = file.originalname.split('.').pop()?.toLowerCase();
          
          if (allowedTypes.includes(fileExtension)) {
            cb(null, true);
          } else {
            cb(new Error('Invalid file type'), false);
          }
        },
      }),
      inject: [ConfigService],
    }),
    StorageModule,
  ],
  controllers: [VerificationController],
  providers: [VerificationService],
  exports: [VerificationService],
})
export class VerificationModule {}
