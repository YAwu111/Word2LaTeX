import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';

import { buildContentDisposition } from '../../common/utils/content-disposition.util';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { DocumentResponseDto } from './dto/document-response.dto';
import { DocumentsService } from './documents.service';

@ApiTags('documents')
@ApiBearerAuth()
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('upload')
  @ApiOperation({ summary: '上传 Word 文档' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['file'],
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @CurrentUser() user: User,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<DocumentResponseDto> {
    return this.documentsService.upload(user, file);
  }

  @Get()
  @ApiOperation({ summary: '获取当前用户的文档列表' })
  list(@CurrentUser() user: User): Promise<DocumentResponseDto[]> {
    return this.documentsService.findAllByUser(user);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取文档详情' })
  detail(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<DocumentResponseDto> {
    return this.documentsService.findOneByUser(user, id);
  }

  @Get(':id/file')
  @ApiOperation({ summary: '下载或预览原始 Word 文档' })
  async downloadOriginal(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { document, stream } = await this.documentsService.getOriginalFile(
      user,
      id,
    );

    response.set({
      'Content-Type': document.mimeType,
      'Content-Disposition': buildContentDisposition(document.originalName, 'inline'),
    });

    return new StreamableFile(stream);
  }

  @Get(':id/latex')
  @ApiOperation({ summary: '获取转换后的 LaTeX 内容' })
  getLatex(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.documentsService.getLatexContent(user, id);
  }
}
