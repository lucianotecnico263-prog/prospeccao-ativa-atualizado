/**
 * Mapper: Google Drive API -> Storage Layer Types
 * 
 * Converte tipos do Google Drive para tipos da Storage Layer
 */

import type { FileMetadata, FilePermission } from '../../types';
import { FileType } from '../../types';
import type { GoogleDriveFile, GoogleDrivePermission } from './types';

/**
 * Mapear arquivo do Google Drive para FileMetadata
 */
export function mapGoogleDriveFileToFileMetadata(
  file: GoogleDriveFile
): FileMetadata {
  return {
    id: file.id,
    name: file.name,
    type: getFileType(file.mimeType),
    size: file.size || 0,
    mimeType: file.mimeType,
    createdAt: file.createdTime ? new Date(file.createdTime) : new Date(),
    updatedAt: file.modifiedTime ? new Date(file.modifiedTime) : new Date(),
    parentId: file.parents?.[0],
    isStarred: file.starred || false,
    isShared: (file.permissions?.length || 0) > 1,
    permissions: file.permissions?.map(mapGoogleDrivePermissionToFilePermission),
    metadata: {
      webViewLink: file.webViewLink,
      webContentLink: file.webContentLink,
      trashed: file.trashed,
    },
  };
}

/**
 * Mapear permissão do Google Drive para FilePermission
 */
export function mapGoogleDrivePermissionToFilePermission(
  permission: GoogleDrivePermission
): FilePermission {
  return {
    id: permission.id,
    type: permission.type as 'user' | 'group' | 'public',
    role: mapGoogleDriveRoleToFileRole(permission.role),
    email: permission.emailAddress,
    displayName: permission.displayName,
    expiresAt: permission.expirationTime ? new Date(permission.expirationTime) : undefined,
  };
}

/**
 * Mapear role do Google Drive para role da Storage Layer
 */
function mapGoogleDriveRoleToFileRole(googleRole: string): 'owner' | 'editor' | 'viewer' {
  switch (googleRole) {
    case 'owner':
    case 'organizer':
    case 'fileOrganizer':
      return 'owner';
    case 'writer':
      return 'editor';
    case 'commenter':
    case 'reader':
    default:
      return 'viewer';
  }
}

/**
 * Mapear role da Storage Layer para role do Google Drive
 */
export function mapFileRoleToGoogleDriveRole(
  role: 'owner' | 'editor' | 'viewer'
): string {
  switch (role) {
    case 'owner':
      return 'owner';
    case 'editor':
      return 'writer';
    case 'viewer':
      return 'reader';
    default:
      return 'reader';
  }
}

/**
 * Obter tipo de arquivo baseado no MIME type
 */
export function getFileType(mimeType: string): FileType {
  if (mimeType === 'application/vnd.google-apps.folder') {
    return FileType.FOLDER;
  }

  if (mimeType.startsWith('image/')) {
    return FileType.IMAGE;
  }

  if (mimeType.startsWith('video/')) {
    return FileType.VIDEO;
  }

  if (mimeType.startsWith('audio/')) {
    return FileType.AUDIO;
  }

  if (mimeType === 'application/pdf') {
    return FileType.PDF;
  }

  if (
    mimeType === 'application/vnd.google-apps.document' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return FileType.DOCUMENT;
  }

  if (
    mimeType === 'application/vnd.google-apps.spreadsheet' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ) {
    return FileType.SPREADSHEET;
  }

  return FileType.OTHER;
}

/**
 * Construir query de pesquisa para Google Drive
 */
export function buildGoogleDriveSearchQuery(
  searchTerm: string,
  parentId?: string,
  excludeTrashed: boolean = true
): string {
  const conditions: string[] = [];

  // Buscar por nome
  conditions.push(`name contains '${escapeSingleQuote(searchTerm)}'`);

  // Filtrar por pasta pai se especificado
  if (parentId) {
    conditions.push(`'${escapeSingleQuote(parentId)}' in parents`);
  }

  // Excluir arquivos na lixeira
  if (excludeTrashed) {
    conditions.push("trashed = false");
  }

  return conditions.join(" and ");
}

/**
 * Escapar aspas simples para Google Drive API
 */
function escapeSingleQuote(str: string): string {
  return str.replace(/'/g, "\\'");
}

/**
 * Obter campos padrão para requisições do Google Drive
 */
export function getDefaultGoogleDriveFields(): string {
  return [
    'id',
    'name',
    'mimeType',
    'size',
    'createdTime',
    'modifiedTime',
    'parents',
    'webViewLink',
    'webContentLink',
    'starred',
    'permissions',
    'trashed',
  ].join(',');
}
