import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { join, isAbsolute } from 'path';
import { firstValueFrom } from 'rxjs';

import { Document } from '../documents/entities/document.entity';

@Injectable()
export class AiClientService {
  private readonly logger = new Logger(AiClientService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async triggerConversion(document: Document): Promise<void> {
    const serverUrl =
      this.configService.get<string>('ai.serverUrl', { infer: true }) ??
      'http://localhost:3001';
    const backendPublicUrl =
      this.configService.get<string>('ai.backendPublicUrl', { infer: true }) ??
      'http://localhost:3000';
    const serviceSecret =
      this.configService.get<string>('ai.serviceSecret', { infer: true }) ?? '';

    const storagePath = isAbsolute(document.storagePath)
      ? document.storagePath
      : join(process.cwd(), document.storagePath);

    const callbackUrl = `${backendPublicUrl}/api/internal/documents/${document.id}/conversion`;

    try {
      await firstValueFrom(
        this.httpService.post(
          `${serverUrl}/api/convert`,
          {
            documentId: document.id,
            storagePath,
            originalName: document.originalName,
            callbackUrl,
          },
          {
            headers: {
              'x-service-secret': serviceSecret,
            },
            timeout: 10000,
          },
        ),
      );
    } catch (error) {
      this.logger.error(
        `failed to trigger AI conversion for ${document.id}: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      );
      throw error;
    }
  }
}
