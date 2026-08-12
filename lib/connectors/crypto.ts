import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "crypto";

// Application-level symmetric encryption for OAuth tokens and API keys.
// The encryption key is derived from ENCRYPTION_KEY (server-only env var).
// In mock mode (no key configured) we fall back to a dev key — tokens are
// still obfuscated at rest but NOT secure; never run production without ENCRYPTION_KEY.

const ALGO = "aes-256-gcm";
const IV_LEN = 12; // GCM standard
const KEY_LEN = 32;

function getEncryptionKey(): Buffer {
  const secret = process.env.ENCRYPTION_KEY ?? "nexus-dev-encryption-key-do-not-use-in-prod";
  return scryptSync(secret, "nexus-salt", KEY_LEN);
}

function isEncryptionConfigured(): boolean {
  return Boolean(process.env.ENCRYPTION_KEY);
}

/** Encrypt plaintext and return a self-contained ciphertext string (iv:authTag:cipher). */
export function encrypt(plaintext: string): string {
  const key = getEncryptionKey();
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv(ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

/** Decrypt a ciphertext produced by encrypt(). Returns null on failure. */
export function decrypt(ciphertext: string): string | null {
  try {
    const parts = ciphertext.split(":");
    if (parts.length !== 3) return null;
    const key = getEncryptionKey();
    const iv = Buffer.from(parts[0], "hex");
    const authTag = Buffer.from(parts[1], "hex");
    const encrypted = Buffer.from(parts[2], "hex");
    const decipher = createDecipheriv(ALGO, key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

export const tokenEncryption = {
  encrypt,
  decrypt,
  isConfigured: isEncryptionConfigured,
};
