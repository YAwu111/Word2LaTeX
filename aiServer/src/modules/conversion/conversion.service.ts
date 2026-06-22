import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { mkdir, writeFile } from 'fs/promises';
import { join, resolve } from 'path';

import { DeepSeekService } from './deepseek.service';
import { DocxExtractorService } from './docx-extractor.service';
import { ConvertDocumentDto } from './dto/convert.dto';

@Injectable()
export class ConversionService {
  private readonly logger = new Logger(ConversionService.name);
  private readonly runningJobs = new Set<string>();

  constructor(
    private readonly docxExtractor: DocxExtractorService,
    private readonly deepSeekService: DeepSeekService,
    private readonly configService: ConfigService,
  ) {}

  enqueueConversion(dto: ConvertDocumentDto) {
    if (this.runningJobs.has(dto.documentId)) {
      return {
        documentId: dto.documentId,
        status: 'processing' as const,
        message: '转换任务已在进行中',
      };
    }

    this.runningJobs.add(dto.documentId);
    void this.processConversion(dto).finally(() => {
      this.runningJobs.delete(dto.documentId);
    });

    return {
      documentId: dto.documentId,
      status: 'accepted' as const,
      message: '转换任务已提交',
    };
  }

  private async processConversion(dto: ConvertDocumentDto) {
    await this.notifyCallback(dto.callbackUrl, {
      status: 'processing',
    });

    try {
      const text = await this.docxExtractor.extractText(dto.storagePath);
      const latex = await this.deepSeekService.convertToLatex(
        text,
        dto.originalName,
      );

      const outputDir =
        this.configService.get<string>('app.latexOutputDir', { infer: true }) ??
        './outputs';
      await mkdir(outputDir, { recursive: true });

      const latexPath = resolve(outputDir, `${dto.documentId}.tex`);
      await writeFile(latexPath, latex, 'utf8');

      await this.notifyCallback(dto.callbackUrl, {
        status: 'completed',
        latexPath,
        latexContent: latex,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'AI 转换失败，请稍后重试';
      this.logger.error(`document ${dto.documentId} failed: ${message}`);

      await this.notifyCallback(dto.callbackUrl, {
        status: 'failed',
        errorMessage: message,
      });
    }
  }

  private async notifyCallback(
    callbackUrl: string,
    payload: {
      status: 'processing' | 'completed' | 'failed';
      latexPath?: string;
      latexContent?: string;
      errorMessage?: string;
    },
  ) {
    const serviceSecret = this.configService.get<string>('app.serviceSecret', {
      infer: true,
    });

    try {
      const response = await fetch(callbackUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-service-secret': serviceSecret ?? '',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.text();
        this.logger.warn(
          `callback failed (${response.status}) for ${callbackUrl}: ${body}`,
        );
      }
    } catch (error) {
      this.logger.error(
        `callback request error for ${callbackUrl}: ${
          error instanceof Error ? error.message : 'unknown'
        }`,
      );
    }
  }
}
