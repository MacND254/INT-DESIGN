import crypto from 'node:crypto';

function deriveKey(raw: string): Buffer {
  if (!raw || raw.length < 32) {
    throw new Error('ENCRYPTION_KEY must be set to at least 32 characters.');
  }
  return crypto.createHash('sha256').update(raw).digest();
}

function getPrimaryKey(): Buffer {
  return deriveKey(process.env.ENCRYPTION_KEY || '');
}

function getCandidateKeys(): Buffer[] {
  const keys = [getPrimaryKey()];
  const prevRaw = process.env.ENCRYPTION_KEY_PREVIOUS || '';
  if (prevRaw.trim()) {
    for (const part of prevRaw.split(',')) {
      const trimmed = part.trim();
      if (trimmed.length >= 32) {
        keys.push(deriveKey(trimmed));
      }
    }
  }
  return keys;
}

export function isEncryptedSecret(payload?: string | null): boolean {
  if (!payload) return false;
  const parts = payload.split(':');
  return parts.length === 3 && parts[0].length === 24 && parts[1].length === 32;
}

export function encryptSecret(plaintext: string): string {
  if (!plaintext) return '';
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getPrimaryKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptSecret(payload: string): string {
  if (!payload) return '';
  const parts = payload.split(':');
  if (parts.length !== 3) return '';
  const [ivHex, tagHex, encHex] = parts;

  for (const key of getCandidateKeys()) {
    try {
      const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
      decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
      const decrypted = Buffer.concat([decipher.update(Buffer.from(encHex, 'hex')), decipher.final()]);
      return decrypted.toString('utf8');
    } catch {
      // Try next key in rotation list
    }
  }
  return '';
}

export function rotateEncryptedSecret(payload: string): { rotated: boolean; value: string } {
  if (!payload) return { rotated: false, value: payload };
  const plaintext = isEncryptedSecret(payload) ? decryptSecret(payload) : payload;
  if (!plaintext) {
    return { rotated: false, value: payload };
  }
  return { rotated: true, value: encryptSecret(plaintext) };
}
