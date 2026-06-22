import {
  BadRequestException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface DeepSeekChatResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: {
    message?: string;
  };
}

@Injectable()
export class DeepSeekService {
  private readonly logger = new Logger(DeepSeekService.name);

  constructor(private readonly configService: ConfigService) {}

  async convertToLatex(documentText: string, originalName: string): Promise<string> {
    const apiKey = this.configService.get<string>('deepseek.apiKey', {
      infer: true,
    });

    if (!apiKey) {
      throw new BadRequestException(
        'DeepSeek API Key 未配置，请在 aiServer/.env 中设置 DEEPSEEK_API_KEY',
      );
    }

    const baseUrl =
      this.configService.get<string>('deepseek.baseUrl', { infer: true }) ??
      'https://api.deepseek.com';
    const model =
      this.configService.get<string>('deepseek.model', { infer: true }) ??
      'deepseek-v4-flash';

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content:
              'You are an expert LaTeX typesetter. Convert Word document content into clean, compilable LaTeX. Preserve headings, lists, emphasis, and paragraph structure. Output ONLY valid LaTeX source code without markdown code fences or explanations.',
          },
          {
            role: 'user',
            content: `Document filename: ${originalName}\n\nContent:\n${documentText}`,
          },
        ],
        thinking: { type: 'disabled' },
        temperature: 0.2,
      }),
    });

    const payload = (await response.json()) as DeepSeekChatResponse;

    if (!response.ok) {
      const message =
        payload.error?.message ?? `DeepSeek API 请求失败 (${response.status})`;
      this.logger.error(message);
      throw new BadRequestException(message);
    }

    const latex = payload.choices?.[0]?.message?.content?.trim();

    if (!latex) {
      throw new BadRequestException('DeepSeek 未返回有效的 LaTeX 内容');
    }

    return this.stripCodeFence(latex);
  }

  private stripCodeFence(content: string): string {
    const fenced = content.match(/^```(?:latex|tex)?\s*([\s\S]*?)```$/i);
    return (fenced?.[1] ?? content).trim();
  }
}
