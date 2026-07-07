/**
 * Interface Pública do Módulo Sharing
 * 
 * Este arquivo define o contrato público do módulo Sharing.
 * Outros módulos devem importar apenas deste arquivo.
 * Implementações internas não devem ser acessadas diretamente.
 */

// Tipos do módulo
export type {
  PermissionLevel,
  SharePermission,
  PublicShareLink,
  ShareRequest,
  ShareRecipient,
  ShareInfo,
  ShareOwner,
  ShareActivity,
  ShareSettings,
  ShareNotification,
  ShareStoreState,
  ShareStoreActions,
  ShareServiceResponse,
  ShareDialogState,
  ShareFormData,
} from './types';

// Tipos compartilhados
export type { Permission, PublicLink } from '@/shared/types';

// Hooks
export {
  useShareStore,
  useShareInfo,
  usePermissions,
  usePublicLinks,
  useShareHistory,
  usePermissionManager,
  usePublicLinkManager,
} from './hooks';

// Serviços
export {
  sharingService,
} from './services';

// Componentes
export {
  ShareDialog,
  PermissionsList,
  PublicLinkManager,
} from './components';
