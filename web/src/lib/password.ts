import bcrypt from 'bcryptjs';

const BCRYPT_PATTERN = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;
const COST_FACTOR = 12;

// PHP writes $2y$ hashes. bcryptjs verifies the same algorithm under the $2b$ prefix.
function normalizeBcrypt(hash: string): string {
  return hash.replace(/^\$2y\$/, () => '$2b$');
}

export function isBcryptHash(value: string): boolean {
  return BCRYPT_PATTERN.test(normalizeBcrypt(value));
}

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, COST_FACTOR);
}

// Keeps hashes that were already bcrypt (from Laravel) and hashes anything else at import time.
export async function toStoredHash(value: string): Promise<string> {
  return isBcryptHash(value) ? normalizeBcrypt(value) : hashPassword(value);
}

export async function verifyPassword(plain: string, storedHash: string): Promise<boolean> {
  if (!isBcryptHash(storedHash)) return false;
  return bcrypt.compare(plain, normalizeBcrypt(storedHash));
}
