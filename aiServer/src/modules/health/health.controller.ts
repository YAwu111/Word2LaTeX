import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      service: 'word2latex-ai-server',
      timestamp: new Date().toISOString(),
    };
  }
}
