import { Injectable, Logger } from '@nestjs/common';
import * as dotenv from 'dotenv';

dotenv.config();

@Injectable()
export class ConfigService {
  private logger = new Logger('ConfigService');

  // Supabase
  getSupabaseUrl(): string {
    return process.env.SUPABASE_URL || '';
  }

  getSupabaseAnonKey(): string {
    return process.env.SUPABASE_ANON_KEY || '';
  }

  getSupabaseServiceRoleKey(): string {
    return process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  }

  // JWT
  getJwtSecret(): string {
    return process.env.JWT_SECRET || 'your-secret-key-change-in-production';
  }

  getJwtExpiration(): string {
    return process.env.JWT_EXPIRATION || '7d';
  }

  // OpenAI
  getOpenAIApiKey(): string {
    return process.env.OPENAI_API_KEY || '';
  }

  getOpenAIModel(): string {
    return process.env.OPENAI_MODEL || 'gpt-4';
  }

  getOpenAITemperature(): number {
    return parseFloat(process.env.OPENAI_TEMPERATURE || '0.3');
  }

  getOpenAIMaxTokens(): number {
    return parseInt(process.env.OPENAI_MAX_TOKENS || '1024');
  }

  // Firebase
  getFirebaseProjectId(): string {
    return process.env.FIREBASE_PROJECT_ID || '';
  }

  getFirebasePrivateKey(): string {
    return process.env.FIREBASE_PRIVATE_KEY || '';
  }

  getFirebaseClientEmail(): string {
    return process.env.FIREBASE_CLIENT_EMAIL || '';
  }

  // General
  getPort(): number {
    return parseInt(process.env.PORT || '3000');
  }

  getEnvironment(): string {
    return process.env.NODE_ENV || 'development';
  }

  isProduction(): boolean {
    return this.getEnvironment() === 'production';
  }

  isDevelopment(): boolean {
    return this.getEnvironment() === 'development';
  }

  // Validación de configuración crítica
  validateCriticalConfig(): void {
    const missing: string[] = [];

    if (!this.getSupabaseUrl()) missing.push('SUPABASE_URL');
    if (!this.getSupabaseAnonKey()) missing.push('SUPABASE_ANON_KEY');
    if (!this.getOpenAIApiKey()) missing.push('OPENAI_API_KEY');
    if (!this.getJwtSecret()) missing.push('JWT_SECRET');

    if (missing.length > 0) {
      this.logger.warn(`⚠️ Variables de entorno faltantes: ${missing.join(', ')}`);
      if (this.isProduction()) {
        throw new Error(`Configuración incompleta: ${missing.join(', ')}`);
      }
    }
  }
}
