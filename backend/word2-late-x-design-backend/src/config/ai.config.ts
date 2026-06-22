import { registerAs } from '@nestjs/config';
import { join } from 'path';

export default registerAs('ai', () => ({
  serverUrl: process.env.AI_SERVER_URL ?? 'http://localhost:3001',
  serviceSecret: process.env.AI_SERVICE_SECRET ?? 'dev-ai-service-secret',
  backendPublicUrl: process.env.BACKEND_PUBLIC_URL ?? 'http://localhost:3000',
  latexOutputDir: process.env.LATEX_OUTPUT_DIR ?? './outputs',
  aiServerLatexDir:
    process.env.AI_SERVER_LATEX_DIR ??
    join(process.cwd(), '../../aiServer/outputs'),
}));