import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { createReadStream } from 'fs';
import { access, mkdir, readFile, writeFile } from 'fs/promises';
import { extname, isAbsolute, join, resolve } from 'path';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';

import {
  DOCX_EXTENSION,
  DOCX_MIME,
} from '../../common/constants/upload.constants';
import {
  buildLatexFileName,
  decodeUploadedFileName,
} from '../../common/utils/content-disposition.util';
import { AiClientService } from '../ai/ai-client.service';
import { ConversionCallbackDto } from './dto/conversion-callback.dto';
import { Document, DocumentStatus } from './entities/document.entity';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);

  constructor(
    @InjectRepository(Document)
    private readonly documentsRepository: Repository<Document>,
    private readonly configService: ConfigService,
    private readonly aiClientService: AiClientService,
  ) {}

  async upload(user: { id: string; username: string }, file: Express.Multer.File) {
    this.validateFile(file);

    const uploadDir =
      this.configService.get<string>('upload.dir', { infer: true }) ??
      './uploads';
    const userDir = join(uploadDir, user.id);
    await mkdir(userDir, { recursive: true });

    const storedName = `${randomUUID()}${DOCX_EXTENSION}`;
    const storagePath = join(userDir, storedName);
    await writeFile(storagePath, file.buffer);

    const document = this.documentsRepository.create({
      userId: user.id,
      userUsername: user.username,
      originalName: decodeUploadedFileName(file.originalname),
      storedName,
      mimeType: file.mimetype || DOCX_MIME,
      size: file.size,
      status: DocumentStatus.PENDING,
      storagePath,
      latexPath: null,
      errorMessage: null,
    });

    const saved = await this.documentsRepository.save(document);
    void this.dispatchConversion(saved);

    return this.toResponse(saved);
  }

  async applyConversionResult(documentId: string, dto: ConversionCallbackDto) {
    const document = await this.documentsRepository.findOne({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('文档不存在');
    }

    if (dto.status === 'processing') {
      document.status = DocumentStatus.PROCESSING;
      document.errorMessage = null;
    }

    if (dto.status === 'completed') {
      document.status = DocumentStatus.COMPLETED;
      document.latexPath = await this.persistLatexFile(
        documentId,
        dto.latexContent,
        dto.latexPath,
      );
      document.errorMessage = null;
    }

    if (dto.status === 'failed') {
      document.status = DocumentStatus.FAILED;
      document.errorMessage = dto.errorMessage ?? 'AI 转换失败';
    }

    const saved = await this.documentsRepository.save(document);
    return this.toResponse(saved);
  }

  async findAllByUser(user: { id: string; username: string }) {
    const documents = await this.documentsRepository.find({
      where: { userId: user.id, userUsername: user.username },
      order: { createdAt: 'DESC' },
    });

    return documents.map((document) => this.toResponse(document));
  }

  async findOneByUser(user: { id: string; username: string }, id: string) {
    const document = await this.findOwnedDocument(user, id);
    return this.toResponse(document);
  }

  async getOriginalFile(user: { id: string; username: string }, id: string) {
    const document = await this.findOwnedDocument(user, id);
    await access(document.storagePath);
    return {
      document,
      stream: createReadStream(document.storagePath),
    };
  }

  async getLatexContent(user: { id: string; username: string }, id: string) {
    const document = await this.findOwnedDocument(user, id);

    if (document.status !== DocumentStatus.COMPLETED || !document.latexPath) {
      throw new BadRequestException('LaTeX 文件尚未生成');
    }

    const latexFilePath = await this.resolveLatexFilePath(document);
    const content = await readFile(latexFilePath, 'utf8');

    return {
      content,
      fileName: buildLatexFileName(document.originalName),
    };
  }

  private async findOwnedDocument(
    user: { id: string; username: string },
    id: string,
  ) {
    const document = await this.documentsRepository.findOne({
      where: { id, userId: user.id, userUsername: user.username },
    });

    if (!document) {
      throw new NotFoundException('文档不存在');
    }

    return document;
  }

  private async persistLatexFile(
    documentId: string,
    latexContent?: string,
    sourcePath?: string,
  ): Promise<string> {
    const outputDir =
      this.configService.get<string>('ai.latexOutputDir', { infer: true }) ??
      './outputs';
    const localDir = resolve(process.cwd(), outputDir);
    await mkdir(localDir, { recursive: true });

    const relativePath = join(outputDir, `${documentId}.tex`);
    const localPath = join(localDir, `${documentId}.tex`);

    if (latexContent) {
      await writeFile(localPath, latexContent, 'utf8');
      return relativePath;
    }

    if (sourcePath) {
      const absoluteSource = isAbsolute(sourcePath)
        ? sourcePath
        : resolve(process.cwd(), sourcePath);

      try {
        await access(absoluteSource);
        const content = await readFile(absoluteSource, 'utf8');
        await writeFile(localPath, content, 'utf8');
        return relativePath;
      } catch {
        this.logger.warn(
          `could not copy latex from ${absoluteSource}, keeping source path`,
        );
        return sourcePath;
      }
    }

    throw new BadRequestException('缺少 LaTeX 转换结果');
  }

  private async resolveLatexFilePath(document: Document): Promise<string> {
    const candidates: string[] = [];

    if (document.latexPath) {
      candidates.push(
        isAbsolute(document.latexPath)
          ? document.latexPath
          : resolve(process.cwd(), document.latexPath),
      );
    }

    const aiServerLatexDir = this.configService.get<string>(
      'ai.aiServerLatexDir',
      { infer: true },
    );
    if (aiServerLatexDir) {
      candidates.push(join(aiServerLatexDir, `${document.id}.tex`));
    }

    candidates.push(
      join(process.cwd(), 'outputs', `${document.id}.tex`),
    );

    for (const candidate of candidates) {
      try {
        await access(candidate);
        return candidate;
      } catch {
        continue;
      }
    }

    throw new NotFoundException('LaTeX 文件不存在');
  }

  private async dispatchConversion(document: Document) {
    try {
      await this.aiClientService.triggerConversion(document);
    } catch (error) {
      this.logger.error(
        `AI conversion dispatch failed for ${document.id}: ${
          error instanceof Error ? error.message : 'unknown'
        }`,
      );

      document.status = DocumentStatus.FAILED;
      document.errorMessage =
        '无法连接 AI 服务，请确认 aiServer 已启动（默认 http://localhost:3001）';
      await this.documentsRepository.save(document);
    }
  }

  private validateFile(file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('请选择要上传的文件');
    }

    const maxSize =
      this.configService.get<number>('upload.maxSize', { infer: true }) ??
      20 * 1024 * 1024;

    const lowerName = file.originalname.toLowerCase();
    const isDocx =
      lowerName.endsWith(DOCX_EXTENSION) ||
      file.mimetype === DOCX_MIME ||
      file.mimetype === 'application/octet-stream';

    if (!isDocx) {
      throw new BadRequestException('仅支持 .docx 格式的 Word 文档');
    }

    if (file.size === 0) {
      throw new BadRequestException('文件为空，请选择有效的 Word 文档');
    }

    if (file.size > maxSize) {
      throw new BadRequestException('文件大小不能超过 20 MB');
    }

    const extension = extname(lowerName);
    if (extension && extension !== DOCX_EXTENSION) {
      throw new BadRequestException('仅支持 .docx 格式的 Word 文档');
    }
  }

  private toResponse(document: Document) {
    return {
      id: document.id,
      originalName: document.originalName,
      mimeType: document.mimeType,
      size: document.size,
      status: document.status,
      latexPath: document.latexPath,
      errorMessage: document.errorMessage,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
    };
  }
}
