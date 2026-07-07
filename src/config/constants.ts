/**
 * Constantes globais da aplicação
 */

export const APP_CONFIG = {
  name: 'Prospecção Ativa',
  description: 'Plataforma moderna de produtividade e gerenciamento de arquivos',
  version: '1.0.0',
  author: 'Manus',
};

export const LIMITS = {
  maxFileSize: 5 * 1024 * 1024 * 1024, // 5GB
  maxFileNameLength: 255,
  maxFolderNameLength: 255,
  defaultPageSize: 20,
  maxPageSize: 100,
};

export const TIMEOUTS = {
  apiTimeout: 30000, // 30 segundos
  sessionTimeout: 24 * 60 * 60 * 1000, // 24 horas
};
