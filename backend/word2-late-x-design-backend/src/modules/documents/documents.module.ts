import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AiModule } from '../ai/ai.module';
import { DocumentsInternalController } from './documents-internal.controller';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { Document } from './entities/document.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Document]), AiModule],
  controllers: [DocumentsController, DocumentsInternalController],
  providers: [DocumentsService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
