import { registerAs } from '@nestjs/config';

export default registerAs('upload', () => ({
  dir: process.env.UPLOAD_DIR ?? './uploads',
  maxSize: parseInt(process.env.MAX_UPLOAD_SIZE ?? `${20 * 1024 * 1024}`, 10),
}));
