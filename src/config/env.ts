/**
 * Configuração de variáveis de ambiente
 * Centraliza todas as variáveis de ambiente da aplicação
 */

// ============================================
// Validação de Variáveis Obrigatórias
// ============================================

import { logger } from '@/shared/utils/logger';

function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key];
  
  if (!value && defaultValue === undefined) {
    // Em produção, algumas variáveis são obrigatórias
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`Variável de ambiente ${key} não definida`);
    }
    return '';
  }
  
  return value || defaultValue || '';
}

// ============================================
// Configurações
// ============================================

export const env = {
  // Application
  nodeEnv: process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  
  // URLs
  appUrl: getEnv('NEXTAUTH_URL', 'http://localhost:3000'),
  apiUrl: getEnv('NEXT_PUBLIC_APP_URL', 'http://localhost:3000'),
  appName: getEnv('NEXT_PUBLIC_APP_NAME', 'Prospecção Ativa'),
  
  // Database
  databaseUrl: getEnv('DATABASE_URL'),
  
  // NextAuth
  nextAuthUrl: getEnv('NEXTAUTH_URL'),
  nextAuthSecret: getEnv('NEXTAUTH_SECRET'),
  
  // Google Drive API (Service Account - Recomendado para acesso centralizado)
  googleDriveServiceAccountEmail: getEnv('GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL', ''),
  googleDriveServiceAccountPrivateKey: getEnv('GOOGLE_DRIVE_SERVICE_ACCOUNT_PRIVATE_KEY', ''),
  
  // Google Drive API (OAuth2 - Alternativo)
  googleDriveClientId: getEnv('GOOGLE_DRIVE_CLIENT_ID', ''),
  googleDriveClientSecret: getEnv('GOOGLE_DRIVE_CLIENT_SECRET', ''),
  googleDriveRefreshToken: getEnv('GOOGLE_DRIVE_REFRESH_TOKEN', ''),
  
  // Logging
  logLevel: getEnv('LOG_LEVEL', 'info'),
};

// ============================================
// Validação de Configuração
// ============================================

export function validateEnv(): void {
  const requiredEnvs = [
    'DATABASE_URL',
    'NEXTAUTH_URL',
    'NEXTAUTH_SECRET',
  ];
  
  const missing = requiredEnvs.filter((key) => !process.env[key]);
  
  // Validar se pelo menos um método de autenticação do Google Drive está configurado
  const hasServiceAccount = !!(process.env.GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_DRIVE_SERVICE_ACCOUNT_PRIVATE_KEY);
  const hasOAuth2 = !!(process.env.GOOGLE_DRIVE_CLIENT_ID && process.env.GOOGLE_DRIVE_CLIENT_SECRET && process.env.GOOGLE_DRIVE_REFRESH_TOKEN);
  
  if (!hasServiceAccount && !hasOAuth2) {
    missing.push('GOOGLE_DRIVE_AUTH (Service Account ou OAuth2)');
  }
  
  if (missing.length > 0) {
    throw new Error(
      `Variáveis de ambiente obrigatórias não definidas: ${missing.join(', ')}`
    );
  }
}

// ============================================
// Validação em Desenvolvimento
// ============================================

if (env.isDevelopment) {
  logger.info('Configurações de Ambiente:', 'Config');
  logger.info(`- Node Env: ${env.nodeEnv}`, 'Config');
  logger.info(`- App URL: ${env.appUrl}`, 'Config');
}
