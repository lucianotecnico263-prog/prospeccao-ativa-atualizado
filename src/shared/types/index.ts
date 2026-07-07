/**
 * Tipos compartilhados entre módulos
 * Estes tipos são utilizados em toda a aplicação
 */

// ============================================
// User & Auth Types
// ============================================

export type UserRole = 'admin' | 'editor' | 'viewer';

export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: UserRole;
  emailVerified: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Session {
  user: User;
  expires: Date;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: User;
  token?: string;
}

// ============================================
// File & Folder Types
// ============================================

export interface File {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  googleDriveId: string;
  ownerId: string;
  folderId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Folder {
  id: string;
  name: string;
  ownerId: string;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FileSystemItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  size?: number;
  mimeType?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// Permission & Sharing Types
// ============================================

export type PermissionLevel = 'view' | 'edit' | 'admin';

export interface Permission {
  id: string;
  fileId: string;
  userId: string;
  level: PermissionLevel;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicLink {
  id: string;
  fileId: string;
  token: string;
  createdBy: string;
  expiresAt: Date | null;
  createdAt: Date;
}

export interface ShareRequest {
  fileId: string;
  userId?: string;
  email?: string;
  level: PermissionLevel;
}

// ============================================
// Activity & Audit Types
// ============================================

export type ActivityAction = 
  | 'upload' 
  | 'download' 
  | 'delete' 
  | 'rename' 
  | 'move' 
  | 'create_folder' 
  | 'share' 
  | 'permission_change' 
  | 'login' 
  | 'logout' 
  | 'notification_created';

export type ActivityType = 'USER_ACTION' | 'SYSTEM_NOTIFICATION';

export interface Activity {
  id: string;
  action: ActivityAction;
  userId: string;
  fileId: string | null;
  metadata?: Record<string, unknown>;
  type?: ActivityType;
  timestamp: Date;
}

// ============================================
// Notification Types
// ============================================

export interface Notification {
  id: string;
  userId: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: Date;
}

// ============================================
// Settings Types
// ============================================

export type Theme = 'light' | 'dark' | 'auto';

export interface UserSettings {
  id: string;
  userId: string;
  theme: Theme;
  language: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  profilePublic: boolean;
  showActivity: boolean;
  updatedAt: Date;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  code: string;
  message: string;
  statusCode: number;
  details?: Record<string, unknown>;
}

// ============================================
// Search Types
// ============================================

export interface SearchQuery {
  q: string;
  filters?: {
    mimeType?: string;
    dateFrom?: Date;
    dateTo?: Date;
    size?: { min: number; max: number };
    owner?: string;
  };
  limit?: number;
  offset?: number;
  sortBy?: 'relevance' | 'date' | 'name' | 'size';
  sortOrder?: 'asc' | 'desc';
}

export interface SearchResult {
  file: File;
  relevance: number;
  highlight?: string;
}

// ============================================
// Google Drive Types
// ============================================

export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  createdTime: string;
  modifiedTime: string;
  webViewLink: string;
  parents?: string[];
}

export interface GoogleDriveFolder {
  id: string;
  name: string;
  mimeType: 'application/vnd.google-apps.folder';
  parents?: string[];
}

// ============================================
// Form Input Types
// ============================================

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
}

export interface CreateFolderInput {
  name: string;
  parentId?: string;
}

export interface UpdateFileInput {
  name?: string;
  folderId?: string;
}

// ============================================
// Utility Types
// ============================================

export type Nullable<T> = T | null;

export type Optional<T> = T | undefined;

export type AsyncFunction<T = void> = () => Promise<T>;

export type ErrorHandler = (error: Error) => void;
