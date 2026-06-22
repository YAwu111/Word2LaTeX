import { Module } from '@nestjs/common';

import { ConversionController } from './conversion.controller';
import { ConversionService } from './conversion.service';
import { DeepSeekService } from './deepseek.service';
import { DocxExtractorService } from './docx-extractor.service';

@Module({
  controllers: [ConversionController],
  providers: [ConversionService, DeepSeekService, DocxExtractorService],
})
export class ConversionModule {}
