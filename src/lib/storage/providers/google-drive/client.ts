/**
 * Cliente HTTP para Google Drive API
 * 
 * Gerencia requisições para a API do Google Drive suportando OAuth2 e Service Account.
 */

import type { GoogleDriveConfig, GoogleDriveAuthResponse } from './types';
import { AppError } from '@/shared/utils/errors';
import { logger } from '@/shared/utils/logger';
import * as jose from 'jose';

const GOOGLE_DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';
const GOOGLE_AUTH_BASE = 'https://oauth2.googleapis.com';

export class GoogleDriveClient {
  private config: GoogleDriveConfig;
  private accessToken?: string;
  private expiresAt?: number;

  constructor(config: GoogleDriveConfig) {
    this.config = config;
    this.accessToken = config.accessToken;
    this.expiresAt = config.expiresAt;
  }

  /**
   * Obter URL de autorização OAuth (apenas para OAuth2)
   */
  getAuthorizationUrl(state?: string): string {
    if (this.config.useServiceAccount) {
      throw new AppError('Authorization URL não disponível para Service Account', 'AUTH_ERROR');
    }

    const params = new URLSearchParams({
      client_id: this.config.clientId || '',
      redirect_uri: this.config.redirectUri || '',
      response_type: 'code',
      scope: [
        'https://www.googleapis.com/auth/drive',
        'https://www.googleapis.com/auth/drive.file',
        'https://www.googleapis.com/auth/drive.metadata',
      ].join(' '),
      access_type: 'offline',
      prompt: 'consent',
      ...(state && { state }),
    });

    return `${GOOGLE_AUTH_BASE}/o/oauth2/v2/auth?${params.toString()}`;
  }

  /**
   * Trocar código de autorização por tokens (apenas para OAuth2)
   */
  async exchangeCodeForTokens(code: string): Promise<GoogleDriveAuthResponse> {
    logger.info('Trocando código de autorização por tokens...');
    
    const response = await fetch(`${GOOGLE_AUTH_BASE}/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: this.config.clientId || '',
        client_secret: this.config.clientSecret || '',
        redirect_uri: this.config.redirectUri || '',
        grant_type: 'authorization_code',
      }).toString(),
    });

    if (!response.ok) {
      const error = await response.text();
      logger.error('Erro ao trocar código por tokens', { error });
      throw new AppError(`Erro ao trocar código por tokens: ${response.statusText}`, 'AUTH_ERROR');
    }

    const data = (await response.json()) as GoogleDriveAuthResponse;
    this.updateTokens(data);

    return data;
  }

  /**
   * Autenticar via Service Account (JWT)
   */
  async authenticateServiceAccount(): Promise<void> {
    if (!this.config.serviceAccountEmail || !this.config.serviceAccountPrivateKey) {
      throw new AppError('Credenciais de Service Account incompletas', 'CONFIG_ERROR');
    }

    logger.info('Autenticando via Service Account (JWT)...');

    try {
      const now = Math.floor(Date.now() / 1000);
      const privateKey = await jose.importPKCS8(
        this.config.serviceAccountPrivateKey.replace(/\\n/g, '\n'),
        'RS256'
      );

      const jwt = await new jose.SignJWT({
        iss: this.config.serviceAccountEmail,
        scope: 'https://www.googleapis.com/auth/drive',
        aud: `${GOOGLE_AUTH_BASE}/token`,
        exp: now + 3600,
        iat: now,
      })
        .setProtectedHeader({ alg: 'RS256' })
        .sign(privateKey);

      const response = await fetch(`${GOOGLE_AUTH_BASE}/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
          assertion: jwt,
        }).toString(),
      });

      if (!response.ok) {
        const error = await response.text();
        logger.error('Erro ao autenticar Service Account', { error });
        throw new AppError(`Erro ao autenticar Service Account: ${response.statusText}`, 'AUTH_ERROR');
      }

      const data = (await response.json()) as GoogleDriveAuthResponse;
      this.updateTokens(data);
      logger.info('Autenticação via Service Account concluída com sucesso');
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Falha na geração de JWT ou troca de token', { error });
      throw new AppError('Falha na autenticação via Service Account', 'AUTH_ERROR');
    }
  }

  /**
   * Renovar access token
   */
  async refreshAccessToken(): Promise<void> {
    if (this.config.useServiceAccount) {
      return this.authenticateServiceAccount();
    }

    if (!this.config.refreshToken) {
      throw new AppError('Refresh token não disponível', 'AUTH_ERROR');
    }

    logger.info('Renovando access token via refresh token...');

    const response = await fetch(`${GOOGLE_AUTH_BASE}/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: this.config.clientId || '',
        client_secret: this.config.clientSecret || '',
        refresh_token: this.config.refreshToken,
        grant_type: 'refresh_token',
      }).toString(),
    });

    if (!response.ok) {
      const error = await response.text();
      logger.error('Erro ao renovar token', { error });
      throw new AppError(`Erro ao renovar token: ${response.statusText}`, 'AUTH_ERROR');
    }

    const data = (await response.json()) as GoogleDriveAuthResponse;
    this.updateTokens(data);
  }

  /**
   * Atualizar tokens internos e na config
   */
  private updateTokens(data: GoogleDriveAuthResponse): void {
    this.accessToken = data.access_token;
    this.expiresAt = Date.now() + data.expires_in * 1000;
    
    this.config.accessToken = data.access_token;
    this.config.expiresAt = this.expiresAt;
    
    if (data.refresh_token) {
      this.config.refreshToken = data.refresh_token;
    }
  }

  /**
   * Fazer requisição para Google Drive API
   */
  async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    // Verificar se o token expirou (com margem de 1 minuto)
    if (!this.accessToken || (this.expiresAt && Date.now() > this.expiresAt - 60000)) {
      await this.refreshAccessToken();
    }

    const url = endpoint.startsWith('http') ? endpoint : `${GOOGLE_DRIVE_API_BASE}${endpoint}`;
    const headers = {
      Authorization: `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json',
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (response.status === 401) {
        logger.warn('Token expirado durante a requisição, tentando renovar...');
        await this.refreshAccessToken();
        return this.request<T>(endpoint, options);
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Erro desconhecido' }));
        logger.error('Erro na requisição Google Drive API', { 
          status: response.status, 
          endpoint,
          error: errorData 
        });
        throw new AppError(`Google Drive API Error: ${response.status}`, 'STORAGE_ERROR', errorData);
      }

      if (response.status === 204) {
        return null as T;
      }

      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Falha na comunicação com Google Drive', { error });
      throw new AppError('Falha na comunicação com Google Drive', 'STORAGE_ERROR');
    }
  }

  /**
   * Verificar se está autenticado e a conexão está ativa
   */
  async validateConnection(): Promise<boolean> {
    try {
      // Tentar listar arquivos da raiz (apenas o primeiro para validar)
      await this.request('/files?pageSize=1&fields=files(id)');
      return true;
    } catch (error) {
      logger.error('Falha na validação da conexão com Google Drive', { error });
      return false;
    }
  }

  setAccessToken(token: string, expiresAt?: number): void {
    this.accessToken = token;
    this.expiresAt = expiresAt;
  }

  getAccessToken(): string | undefined {
    return this.accessToken;
  }

  /**
   * Upload de arquivo para o Google Drive
   * Suporta upload simples e multipart
   */
  async uploadFile(
    file: File | Blob,
    name: string,
    parentId?: string,
    onProgress?: (progress: number) => void
  ): Promise<string> {
    logger.info(`Iniciando upload do arquivo: ${name}`);

    const metadata = {
      name,
      parents: parentId ? [parentId] : [],
    };

    const formData = new FormData();
    formData.append(
      'metadata',
      new Blob([JSON.stringify(metadata)], { type: 'application/json' })
    );
    formData.append('file', file);

    if (onProgress) onProgress(10);

    const uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id';
    
    if (!this.accessToken || (this.expiresAt && Date.now() > this.expiresAt - 60000)) {
      await this.refreshAccessToken();
    }

    const response = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Erro desconhecido' }));
      logger.error('Erro no upload Google Drive', { status: response.status, error: errorData });
      throw new AppError(`Upload Error: ${response.status}`, 'STORAGE_ERROR', errorData);
    }

    const data = await response.json() as { id: string };
    
    if (onProgress) onProgress(100);
    logger.info(`Upload concluído: ${name} (ID: ${data.id})`);
    return data.id;
  }

  /**
   * Obter URL de download do arquivo
   */
  getDownloadUrl(fileId: string): string {
    return `${GOOGLE_DRIVE_API_BASE}/files/${fileId}?alt=media`;
  }

  /**
   * Fazer download de arquivo como Blob
   */
  async downloadFile(fileId: string): Promise<Blob> {
    logger.info(`Fazendo download do arquivo: ${fileId}`);
    
    if (!this.accessToken || (this.expiresAt && Date.now() > this.expiresAt - 60000)) {
      await this.refreshAccessToken();
    }

    const response = await fetch(this.getDownloadUrl(fileId), {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
    });

    if (!response.ok) {
      logger.error(`Erro no download do arquivo ${fileId}: ${response.statusText}`);
      throw new AppError(`Erro no download: ${response.status}`, 'STORAGE_ERROR');
    }

    return await response.blob();
  }
}
