import { Injectable, Logger } from '@nestjs/common';
import { readFile } from 'fs/promises';
import mammoth from 'mammoth';

@Injectable()
export class DocxExtractorService {
  private readonly logger = new Logger(DocxExtractorService.name);

  async extractText(filePath: string): Promise<string> {
    const buffer = await readFile(filePath);
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value.trim();

    if (!text) {
      throw new Error('文档中未提取到有效文本内容');
    }

    if (result.messages.length > 0) {
      this.logger.debug(
        `docx warnings: ${result.messages.map((item) => item.message).join('; ')}`,
      );
    }

    return text;
  }
}
