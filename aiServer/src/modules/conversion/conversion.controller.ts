import { Body, Controller, Post, UseGuards } from '@nestjs/common';

import { ServiceSecretGuard } from '../../common/guards/service-secret.guard';
import { ConversionService } from './conversion.service';
import { ConvertDocumentDto } from './dto/convert.dto';

@Controller('convert')
@UseGuards(ServiceSecretGuard)
export class ConversionController {
  constructor(private readonly conversionService: ConversionService) {}

  @Post()
  convert(@Body() dto: ConvertDocumentDto) {
    return this.conversionService.enqueueConversion(dto);
  }
}
