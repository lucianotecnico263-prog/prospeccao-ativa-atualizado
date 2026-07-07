/**
 * Utilitários de Diagnóstico para Google Drive
 * 
 * Permite validar a conexão, autenticação e permissões da integração.
 */

import { GoogleDriveProvider } from './GoogleDriveProvider';
import type { GoogleDriveConfig } from './types';
import { logger } from '@/shared/utils/logger';
import { env } from '@/config/env';

export async function runGoogleDriveDiagnostics(): Promise<{
  success: boolean;
  checks: {
    config: boolean;
    connection: boolean;
    auth: boolean;
    rootAccess: boolean;
    permissions: boolean;
  };
  details: string[];
}> {
  const details: string[] = [];
  const checks = {
    config: false,
    connection: false,
    auth: false,
    rootAccess: false,
    permissions: false,
  };

  logger.info('Iniciando diagnóstico do Google Drive...');

  try {
    // 1. Validar Configuração
    const config: GoogleDriveConfig = {
      serviceAccountEmail: env.googleDriveServiceAccountEmail,
      serviceAccountPrivateKey: env.googleDriveServiceAccountPrivateKey,
      clientId: env.googleDriveClientId,
      clientSecret: env.googleDriveClientSecret,
      refreshToken: env.googleDriveRefreshToken,
      useServiceAccount: !!(env.googleDriveServiceAccountEmail && env.googleDriveServiceAccountPrivateKey),
    };

    if (!config.useServiceAccount && (!config.clientId || !config.clientSecret || !config.refreshToken)) {
      details.push('ERRO: Configurações de autenticação incompletas (Service Account ou OAuth2).');
    } else {
      checks.config = true;
      details.push(`OK: Configuração carregada (${config.useServiceAccount ? 'Service Account' : 'OAuth2'}).`);
    }

    if (!checks.config) return { success: false, checks, details };

    // 2. Inicializar Provider
    const provider = new GoogleDriveProvider(config);
    
    // 3. Validar Conexão e Autenticação
    const isConnected = await provider.isConnected();
    if (isConnected) {
      checks.connection = true;
      checks.auth = true;
      details.push('OK: Conexão e autenticação validadas com sucesso.');
    } else {
      details.push('ERRO: Falha na conexão ou autenticação com a API do Google Drive.');
      return { success: false, checks, details };
    }

    // 4. Validar Acesso à Raiz
    try {
      const rootFiles = await provider.listFiles({ pageSize: 1 });
      checks.rootAccess = true;
      details.push(`OK: Acesso à pasta raiz confirmado. Encontrados ${rootFiles.totalResults} itens.`);
    } catch (error) {
      details.push(`ERRO: Falha ao acessar a pasta raiz: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }

    // 5. Validar Permissões (Tentar obter metadados de um item ou da própria raiz)
    try {
      await provider.getMetadata('root');
      checks.permissions = true;
      details.push('OK: Permissões de leitura de metadados confirmadas.');
    } catch (error) {
      details.push(`AVISO: Falha ao ler metadados da raiz: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }

    const success = Object.values(checks).every(v => v === true);
    return { success, checks, details };

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erro fatal desconhecido';
    details.push(`FALHA CRÍTICA: ${errorMsg}`);
    logger.error('Erro fatal durante diagnóstico do Google Drive', { error });
    return { success: false, checks, details };
  }
}
