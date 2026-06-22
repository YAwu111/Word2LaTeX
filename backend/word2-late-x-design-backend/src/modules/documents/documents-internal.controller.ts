import { Body, Controller, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';

import { Public } from '../../common/decorators/public.decorator';
import { ServiceSecretGuard } from '../../common/guards/service-secret.guard';
import { ConversionCallbackDto } from './dto/conversion-callback.dto';
import { DocumentsService } from './documents.service';

@Controller('internal/documents')
@Public()
@UseGuards(ServiceSecretGuard)
export class DocumentsInternalController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post(':id/conversion')
  handleConversionCallback(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ConversionCallbackDto,
  ) {
    return this.documentsService.applyConversionResult(id, dto);
  }
}
