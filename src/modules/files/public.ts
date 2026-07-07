/**
 * Interface Pública do Módulo Files
 * 
 * Este arquivo define o contrato público do módulo Files.
 * Outros módulos devem importar apenas deste arquivo.
 * Implementações internas não devem ser acessadas diretamente.
 */

// Tipos
export type {
  File,
  Folder,
  FileSystemItem,
} from '@/shared/types';

export type {
  UploadProgress,
  UploadRequest,
  UploadResponse,
  MultipleUploadResponse,
  FolderHierarchy,
  CreateFolderRequest,
  RenameFolderRequest,
  MoveFolderRequest,
  DeleteFolderRequest,
  RenameFileRequest,
  MoveFileRequest,
  DeleteFileRequest,
  DragDropEvent,
  DropZoneState,
  FileListItem,
  FileListOptions,
  FileStoreState,
  FileStoreActions,
  FileServiceResponse,
} from './types';

// Hooks
export {
  useFileStore,
  useCurrentFolderFiles,
  useCurrentFolderSubfolders,
  useUploadManager,
  useItemSelection,
} from './hooks';

// Serviços
export {
  fileService,
  folderService,
} from './services';

// Componentes (apenas componentes reutilizáveis)
export {
  UploadArea,
  UploadProgress,
  FolderManager,
  FileList,
} from './components';
