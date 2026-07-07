/**
 * Constantes globais da aplicação
 */

// ============================================
// Aplicação
// ============================================

export const APP_NAME = 'Prospecção Ativa';
export const APP_DESCRIPTION = 'Plataforma moderna de produtividade e gerenciamento de arquivos';
export const APP_VERSION = '1.0.0';

// ============================================
// Limites
// ============================================

export const MAX_FILE_SIZE = 5 * 1024 * 1024 * 1024; // 5GB
export const MAX_FILE_NAME_LENGTH = 255;
export const MAX_FOLDER_NAME_LENGTH = 255;

// ============================================
// Paginação
// ============================================

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// ============================================
// Timeouts
// ============================================

export const API_TIMEOUT = 30000; // 30 segundos
export const SESSION_TIMEOUT = 24 * 60 * 60 * 1000; // 24 horas

// ============================================
// Roles
// ============================================

export const ROLES = {
  ADMIN: 'admin',
  EDITOR: 'editor',
  VIEWER: 'viewer',
} as const;

// ============================================
// Permission Levels
// ============================================

export const PERMISSION_LEVELS = {
  VIEW: 'view',
  EDIT: 'edit',
  ADMIN: 'admin',
} as const;

// ============================================
// MIME Types
// ============================================

export const MIME_TYPES = {
  PDF: 'application/pdf',
  WORD: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  EXCEL: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  POWERPOINT: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  TEXT: 'text/plain',
  IMAGE: 'image/*',
  VIDEO: 'video/*',
  AUDIO: 'audio/*',
  FOLDER: 'application/vnd.google-apps.folder',
  GOOGLE_DOC: 'application/vnd.google-apps.document',
  GOOGLE_SHEET: 'application/vnd.google-apps.spreadsheet',
  GOOGLE_SLIDE: 'application/vnd.google-apps.presentation',
} as const;

// ============================================
// Ações de Atividade
// ============================================

export const ACTIVITY_ACTIONS = {
  UPLOAD: 'upload',
  DOWNLOAD: 'download',
  DELETE: 'delete',
  SHARE: 'share',
  UNSHARE: 'unshare',
  RENAME: 'rename',
  MOVE: 'move',
  LOGIN: 'login',
  LOGOUT: 'logout',
} as const;

// ============================================
// URLs Internas
// ============================================

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  FILES: '/files',
  SETTINGS: '/settings',
  PROFILE: '/profile',
} as const;

// ============================================
// URLs de API
// ============================================

export const API_ROUTES = {
  AUTH: {
    SIGNIN: '/api/auth/signin',
    SIGNUP: '/api/auth/signup',
    SIGNOUT: '/api/auth/signout',
    SESSION: '/api/auth/session',
  },
  FILES: {
    LIST: '/api/files',
    UPLOAD: '/api/files/upload',
    DOWNLOAD: '/api/files/:id/download',
    DELETE: '/api/files/:id',
    UPDATE: '/api/files/:id',
  },
  SEARCH: {
    SEARCH: '/api/search',
    ADVANCED: '/api/search/advanced',
  },
  SHARING: {
    SHARE: '/api/sharing/share',
    PERMISSIONS: '/api/sharing/:fileId/permissions',
    PUBLIC_LINK: '/api/sharing/public-link',
  },
  SETTINGS: {
    GET: '/api/settings',
    UPDATE: '/api/settings',
  },
} as const;
