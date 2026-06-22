import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  port: parseInt(process.env.PORT ?? '3001', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  serviceSecret: process.env.AI_SERVICE_SECRET ?? 'dev-ai-service-secret',
  latexOutputDir: process.env.LATEX_OUTPUT_DIR ?? './outputs',
}));
