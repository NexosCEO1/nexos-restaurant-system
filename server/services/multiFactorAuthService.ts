import crypto from 'crypto';
import { encryptionService } from './encryptionService';
import { securityMonitoring } from './securityMonitoringService';

export interface TwoFactorSecret {
  secret: string;
  backupCodes: string[];
  isEnabled: boolean;
  lastUsed?: string;
}

export interface AuthenticationAttempt {
  userId: string;
  method: 'password' | 'totp' | 'backup_code' | 'api_key';
  success: boolean;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
}

export class MultiFactorAuthService {
  private userSecrets = new Map<string, TwoFactorSecret>();
  private activeApiKeys = new Map<string, { userId: string; permissions: string[]; expiresAt: string }>();

  constructor() {
    console.log('🔐 Multi-Factor Authentication Service initialized');
    console.log('📱 TOTP Support: ACTIVE');
    console.log('🔑 API Key Management: ENTERPRISE-GRADE');
    console.log('🛡️ Backup Codes: SECURE RECOVERY');
  }

  /**
   * Generates a new TOTP secret for a user
   * @param userId - User ID
   * @returns TOTP secret and backup codes
   */
  generateTwoFactorSecret(userId: string): { secret: string; qrCode: string; backupCodes: string[] } {
    // Generate a random secret (160 bits / 32 base32 characters)
    const secret = this.generateBase32Secret();
    
    // Generate backup codes
    const backupCodes = this.generateBackupCodes();
    
    // Store encrypted
    const encryptedSecret = encryptionService.encrypt(secret);
    const encryptedBackupCodes = backupCodes.map(code => encryptionService.encrypt(code));
    
    this.userSecrets.set(userId, {
      secret: `${encryptedSecret.encrypted}:${encryptedSecret.iv}:${encryptedSecret.tag}`,
      backupCodes: encryptedBackupCodes.map(enc => `${enc.encrypted}:${enc.iv}:${enc.tag}`),
      isEnabled: false
    });

    // Generate QR code data (in production, use a proper TOTP library)
    const qrCode = `otpauth://totp/NEXOS:${userId}?secret=${secret}&issuer=NEXOS&algorithm=SHA1&digits=6&period=30`;

    securityMonitoring.logSecurityEvent({
      eventType: 'authentication',
      severity: 'medium',
      userId,
      details: { action: 'totp_secret_generated' }
    });

    return { secret, qrCode, backupCodes };
  }

  /**
   * Enables two-factor authentication for a user
   * @param userId - User ID
   * @param totpCode - TOTP code to verify
   * @returns Success status
   */
  enableTwoFactor(userId: string, totpCode: string): boolean {
    const userSecret = this.userSecrets.get(userId);
    if (!userSecret) {
      securityMonitoring.logSecurityEvent({
        eventType: 'authentication',
        severity: 'high',
        userId,
        details: { action: 'totp_enable_failed', reason: 'no_secret' }
      });
      return false;
    }

    const [encrypted, iv, tag] = userSecret.secret.split(':');
    const secret = encryptionService.decrypt({ encrypted, iv, tag });
    
    if (this.verifyTOTP(secret, totpCode)) {
      userSecret.isEnabled = true;
      userSecret.lastUsed = new Date().toISOString();
      
      securityMonitoring.logSecurityEvent({
        eventType: 'authentication',
        severity: 'medium',
        userId,
        details: { action: 'totp_enabled' }
      });
      
      console.log(`🔐 Two-Factor Authentication enabled for user: ${userId}`);
      return true;
    }

    securityMonitoring.logSecurityEvent({
      eventType: 'authentication',
      severity: 'high',
      userId,
      details: { action: 'totp_enable_failed', reason: 'invalid_code' }
    });

    return false;
  }

  /**
   * Verifies a TOTP code
   * @param userId - User ID
   * @param totpCode - TOTP code to verify
   * @returns Verification result
   */
  verifyTwoFactor(userId: string, totpCode: string): boolean {
    const userSecret = this.userSecrets.get(userId);
    if (!userSecret || !userSecret.isEnabled) {
      return false;
    }

    // Check if it's a backup code
    if (this.verifyBackupCode(userId, totpCode)) {
      return true;
    }

    // Verify TOTP code
    const [encrypted, iv, tag] = userSecret.secret.split(':');
    const secret = encryptionService.decrypt({ encrypted, iv, tag });
    
    const isValid = this.verifyTOTP(secret, totpCode);
    
    if (isValid) {
      userSecret.lastUsed = new Date().toISOString();
      securityMonitoring.logSecurityEvent({
        eventType: 'authentication',
        severity: 'low',
        userId,
        details: { action: 'totp_verified' }
      });
    } else {
      securityMonitoring.logSecurityEvent({
        eventType: 'authentication',
        severity: 'high',
        userId,
        details: { action: 'totp_failed' }
      });
    }

    return isValid;
  }

  /**
   * Generates a secure API key for programmatic access
   * @param userId - User ID
   * @param permissions - Array of permissions
   * @param expiresInDays - Expiration in days
   * @returns API key
   */
  generateApiKey(userId: string, permissions: string[], expiresInDays: number = 30): string {
    const apiKey = `nxs_${encryptionService.generateSecureToken(32)}`;
    const expiresAt = new Date(Date.now() + (expiresInDays * 24 * 60 * 60 * 1000)).toISOString();
    
    this.activeApiKeys.set(apiKey, {
      userId,
      permissions,
      expiresAt
    });

    securityMonitoring.logSecurityEvent({
      eventType: 'authentication',
      severity: 'medium',
      userId,
      details: { action: 'api_key_generated', permissions, expiresAt }
    });

    console.log(`🔑 API Key generated for user: ${userId} (expires: ${expiresAt})`);
    return apiKey;
  }

  /**
   * Validates an API key
   * @param apiKey - API key to validate
   * @returns Validation result with user info
   */
  validateApiKey(apiKey: string): { valid: boolean; userId?: string; permissions?: string[] } {
    const keyData = this.activeApiKeys.get(apiKey);
    
    if (!keyData) {
      securityMonitoring.logSecurityEvent({
        eventType: 'authentication',
        severity: 'high',
        details: { action: 'api_key_invalid', apiKey: apiKey.substring(0, 10) + '...' }
      });
      return { valid: false };
    }

    // Check expiration
    if (new Date(keyData.expiresAt) < new Date()) {
      this.activeApiKeys.delete(apiKey);
      securityMonitoring.logSecurityEvent({
        eventType: 'authentication',
        severity: 'medium',
        userId: keyData.userId,
        details: { action: 'api_key_expired' }
      });
      return { valid: false };
    }

    securityMonitoring.logSecurityEvent({
      eventType: 'authentication',
      severity: 'low',
      userId: keyData.userId,
      details: { action: 'api_key_validated' }
    });

    return {
      valid: true,
      userId: keyData.userId,
      permissions: keyData.permissions
    };
  }

  /**
   * Generates a base32 secret for TOTP
   */
  private generateBase32Secret(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let secret = '';
    for (let i = 0; i < 32; i++) {
      secret += chars[Math.floor(Math.random() * chars.length)];
    }
    return secret;
  }

  /**
   * Generates backup codes
   */
  private generateBackupCodes(): string[] {
    const codes = [];
    for (let i = 0; i < 10; i++) {
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      codes.push(code);
    }
    return codes;
  }

  /**
   * Verifies a TOTP code (simplified implementation)
   * In production, use a proper TOTP library like @otplib/preset-default
   */
  private verifyTOTP(secret: string, code: string): boolean {
    // Simplified TOTP verification for demo
    // In production, implement proper TOTP algorithm with time windows
    const currentTime = Math.floor(Date.now() / 1000 / 30);
    const expectedCode = this.generateTOTP(secret, currentTime);
    return expectedCode === code;
  }

  /**
   * Generates a TOTP code (simplified implementation)
   */
  private generateTOTP(secret: string, timeStep: number): string {
    // Simplified TOTP generation for demo
    // In production, implement proper TOTP algorithm
    const hash = crypto.createHmac('sha1', secret).update(timeStep.toString()).digest();
    const offset = hash[hash.length - 1] & 0xf;
    const binary = ((hash[offset] & 0x7f) << 24) | ((hash[offset + 1] & 0xff) << 16) | ((hash[offset + 2] & 0xff) << 8) | (hash[offset + 3] & 0xff);
    const otp = binary % 1000000;
    return otp.toString().padStart(6, '0');
  }

  /**
   * Verifies a backup code
   */
  private verifyBackupCode(userId: string, code: string): boolean {
    const userSecret = this.userSecrets.get(userId);
    if (!userSecret) return false;

    for (let i = 0; i < userSecret.backupCodes.length; i++) {
      const [encrypted, iv, tag] = userSecret.backupCodes[i].split(':');
      try {
        const backupCode = encryptionService.decrypt({ encrypted, iv, tag });
        if (backupCode === code.toUpperCase()) {
          // Remove used backup code
          userSecret.backupCodes.splice(i, 1);
          securityMonitoring.logSecurityEvent({
            eventType: 'authentication',
            severity: 'medium',
            userId,
            details: { action: 'backup_code_used' }
          });
          return true;
        }
      } catch (error) {
        // Continue checking other codes
      }
    }

    return false;
  }

  /**
   * Gets authentication status for a user
   */
  getAuthStatus(userId: string): any {
    const userSecret = this.userSecrets.get(userId);
    return {
      twoFactorEnabled: userSecret?.isEnabled || false,
      lastUsed: userSecret?.lastUsed,
      backupCodesRemaining: userSecret?.backupCodes.length || 0,
      activeApiKeys: Array.from(this.activeApiKeys.entries())
        .filter(([_, data]) => data.userId === userId)
        .length
    };
  }
}

// Singleton instance for application-wide use
export const multiFactorAuth = new MultiFactorAuthService();