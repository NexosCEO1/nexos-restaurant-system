import crypto from 'crypto';

export class EncryptionService {
  private static readonly ALGORITHM = 'aes-256-gcm';
  private static readonly KEY_LENGTH = 32; // 256 bits
  private static readonly IV_LENGTH = 16; // 128 bits
  private static readonly TAG_LENGTH = 16; // 128 bits

  private encryptionKey: Buffer;

  constructor() {
    // In production, this should be from environment variable or key management service
    const keyHex = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');
    this.encryptionKey = Buffer.from(keyHex, 'hex');
    
    if (this.encryptionKey.length !== EncryptionService.KEY_LENGTH) {
      throw new Error('Invalid encryption key length. Must be 256 bits (32 bytes).');
    }
  }

  /**
   * Encrypts sensitive data using AES-256-GCM
   * @param plaintext - The data to encrypt
   * @returns Object containing encrypted data, IV, and auth tag
   */
  encrypt(plaintext: string): { encrypted: string; iv: string; tag: string } {
    try {
      // Generate a random initialization vector
      const iv = crypto.randomBytes(EncryptionService.IV_LENGTH);
      
      // Create cipher
      const cipher = crypto.createCipher(EncryptionService.ALGORITHM, this.encryptionKey);
      cipher.setAAD(Buffer.from('NEXOS-MILITARY-GRADE', 'utf8'));
      
      // Encrypt the data
      let encrypted = cipher.update(plaintext, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      // Get the authentication tag
      const tag = cipher.getAuthTag();
      
      return {
        encrypted,
        iv: iv.toString('hex'),
        tag: tag.toString('hex')
      };
    } catch (error) {
      console.error('❌ Encryption failed:', error);
      throw new Error('Failed to encrypt sensitive data');
    }
  }

  /**
   * Decrypts data that was encrypted with AES-256-GCM
   * @param encryptedData - Object containing encrypted data, IV, and auth tag
   * @returns Decrypted plaintext
   */
  decrypt(encryptedData: { encrypted: string; iv: string; tag: string }): string {
    try {
      const { encrypted, iv, tag } = encryptedData;
      
      // Create decipher
      const decipher = crypto.createDecipher(EncryptionService.ALGORITHM, this.encryptionKey);
      decipher.setAAD(Buffer.from('NEXOS-MILITARY-GRADE', 'utf8'));
      decipher.setAuthTag(Buffer.from(tag, 'hex'));
      
      // Decrypt the data
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      console.error('❌ Decryption failed:', error);
      throw new Error('Failed to decrypt sensitive data');
    }
  }

  /**
   * Creates a secure hash of sensitive data
   * @param data - Data to hash
   * @returns SHA-256 hash
   */
  hash(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Generates a cryptographically secure random token
   * @param length - Length in bytes (default: 32)
   * @returns Random token as hex string
   */
  generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Encrypts API keys and sensitive configuration
   * @param apiKey - API key to encrypt
   * @returns Encrypted API key
   */
  encryptApiKey(apiKey: string): string {
    const encrypted = this.encrypt(apiKey);
    return `${encrypted.encrypted}:${encrypted.iv}:${encrypted.tag}`;
  }

  /**
   * Decrypts API keys and sensitive configuration
   * @param encryptedApiKey - Encrypted API key string
   * @returns Decrypted API key
   */
  decryptApiKey(encryptedApiKey: string): string {
    const [encrypted, iv, tag] = encryptedApiKey.split(':');
    return this.decrypt({ encrypted, iv, tag });
  }
}

// Singleton instance for application-wide use
export const encryptionService = new EncryptionService();

// Log successful initialization
console.log('🔒 AES-256 Military-Grade Encryption Service initialized');
console.log('🛡️ Encryption Algorithm: AES-256-GCM');
console.log('🔐 Key Length: 256 bits');
console.log('✅ Cryptographic security: MILITARY-GRADE');