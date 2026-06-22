import { randomBytes } from 'crypto';

const ID_ALPHABET =
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/** 12 位 NanoID 风格短 ID，索引友好、碰撞概率极低 */
export function generateShortId(size = 12): string {
  const bytes = randomBytes(size);
  let id = '';

  for (let index = 0; index < size; index += 1) {
    id += ID_ALPHABET[bytes[index] % ID_ALPHABET.length];
  }

  return id;
}
