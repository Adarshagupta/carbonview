import { Module } from '@nestjs/common';
import { TokenizationController } from './tokenization.controller';
import { TokenizationService } from './tokenization.service';
import { BlockchainModule } from '../blockchain/blockchain.module';
import { StorageModule } from '../storage/storage.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [BlockchainModule, StorageModule, PrismaModule],
  controllers: [TokenizationController],
  providers: [TokenizationService],
  exports: [TokenizationService],
})
export class TokenizationModule {}
