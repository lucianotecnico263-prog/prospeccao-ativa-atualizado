/**
 * Tipos específicos do módulo Sharing
 * Estes tipos estendem e complementam os tipos compartilhados
 */

// ============================================
// Permission Types
// ============================================

export type PermissionLevel = 'viewer' | 'editor' | 'owner';

export interface SharePermission {
  id: string;
  itemId: string; // fileId ou folderId
  itemType: 'file' | 'folder';
  userId?: string;
  email?: string;
  level: PermissionLevel;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface PublicShareLink {
  id: string;
  itemId: string;
  itemType: 'file' | 'folder';
  token: string;
  level: PermissionLevel;
  expiresAt?: Date;
  maxDownloads?: number;
  downloadCount: number;
  createdAt: Date;
  createdBy: string;
  isActive: boolean;
}

export interface ShareRequest {
  itemId: string;
  itemType: 'file' | 'folder';
  recipients: ShareRecipient[];
  level: PermissionLevel;
  message?: string;
}

export interface ShareRecipient {
  userId?: string;
  email?: string;
  name?: string;
}

export interface ShareInfo {
  itemId: string;
  itemType: 'file' | 'folder';
  owner: ShareOwner;
  permissions: SharePermission[];
  publicLinks: PublicShareLink[];
  sharedWith: number; // número de pessoas com acesso
}

export interface ShareOwner {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface ShareActivity {
  id: string;
  itemId: string;
  action: 'shared' | 'unshared' | 'permission_changed' | 'link_created' | 'link_revoked';
  performedBy: string;
  targetUser?: string;
  targetEmail?: string;
  level?: PermissionLevel;
  timestamp: Date;
}

// ============================================
// Share Settings Types
// ============================================

export interface ShareSettings {
  allowPublicSharing: boolean;
  allowDownload: boolean;
  allowPreview: boolean;
  defaultPermission: PermissionLevel;
  expirationDays?: number;
}

export interface ShareNotification {
  id: string;
  recipientEmail: string;
  itemId: string;
  itemName: string;
  sharedBy: string;
  level: PermissionLevel;
  message?: string;
  createdAt: Date;
  readAt?: Date;
}

// ============================================
// Share Store Types
// ============================================

export interface ShareStoreState {
  shareInfo: ShareInfo | null;
  permissions: SharePermission[];
  publicLinks: PublicShareLink[];
  shareHistory: ShareActivity[];
  isLoading: boolean;
  error: string | null;
}

export interface ShareStoreActions {
  setShareInfo: (info: ShareInfo | null) => void;
  setPermissions: (permissions: SharePermission[]) => void;
  setPublicLinks: (links: PublicShareLink[]) => void;
  addPermission: (permission: SharePermission) => void;
  removePermission: (permissionId: string) => void;
  updatePermission: (permissionId: string, level: PermissionLevel) => void;
  addPublicLink: (link: PublicShareLink) => void;
  removePublicLink: (linkId: string) => void;
  addShareActivity: (activity: ShareActivity) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

// ============================================
// Share Service Response Types
// ============================================

export interface ShareServiceResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================
// Share Dialog Types
// ============================================

export interface ShareDialogState {
  isOpen: boolean;
  itemId?: string;
  itemType?: 'file' | 'folder';
  itemName?: string;
}

export interface ShareFormData {
  recipients: ShareRecipient[];
  level: PermissionLevel;
  message?: string;
  expiresAt?: Date;
}
