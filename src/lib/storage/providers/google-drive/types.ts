/**
 * Tipos para Google Drive API
 */

export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: number;
  createdTime?: string;
  modifiedTime?: string;
  parents?: string[];
  webViewLink?: string;
  webContentLink?: string;
  starred?: boolean;
  permissions?: GoogleDrivePermission[];
  trashed?: boolean;
  properties?: Record<string, string>;
}

export interface GoogleDrivePermission {
  id: string;
  type: 'user' | 'group' | 'domain' | 'anyone';
  role: 'owner' | 'organizer' | 'fileOrganizer' | 'writer' | 'commenter' | 'reader';
  emailAddress?: string;
  displayName?: string;
  expirationTime?: string;
}

export interface GoogleDriveListResponse {
  files: GoogleDriveFile[];
  nextPageToken?: string;
  incompleteSearch?: boolean;
}

export interface GoogleDriveSearchQuery {
  q: string;
  spaces?: string;
  pageSize?: number;
  pageToken?: string;
  orderBy?: string;
  fields?: string;
}

export interface GoogleDriveConfig {
  // OAuth2 Config (opcional se usar Service Account)
  clientId?: string;
  clientSecret?: string;
  redirectUri?: string;
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number;
  
  // Service Account Config (opcional se usar OAuth2)
  serviceAccountEmail?: string;
  serviceAccountPrivateKey?: string;
  
  // Configurações Gerais
  useServiceAccount?: boolean;
}

export interface GoogleDriveAuthResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope: string;
}
