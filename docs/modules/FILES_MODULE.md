# Módulo Files - Documentação

## Visão Geral

O módulo **Files** é responsável por gerenciar arquivos e pastas na plataforma Prospecção Ativa. Nesta primeira sprint, implementamos as funcionalidades essenciais de upload, gerenciamento de pastas e drag-and-drop.

## Funcionalidades Implementadas

### 1. Upload de Arquivos

**Características:**
- Upload individual e múltiplo
- Barra de progresso em tempo real
- Validação de tamanho de arquivo
- Tratamento de erros
- Feedback visual

**Uso:**
```typescript
import { UploadArea } from '@/modules/files';

export function MyComponent() {
  return (
    <UploadArea
      folderId="folder-id"
      onUploadComplete={(fileIds) => console.log('Uploaded:', fileIds)}
      maxFileSize={5 * 1024 * 1024 * 1024} // 5GB
    />
  );
}
```

### 2. Gerenciamento de Pastas

**Operações Suportadas:**
- Criar pasta
- Renomear pasta
- Excluir pasta (com conteúdo)
- Mover pasta
- Listar hierarquia de pastas

**Uso:**
```typescript
import { FolderManager } from '@/modules/files';

export function MyComponent() {
  return (
    <FolderManager
      onFolderCreated={(folder) => console.log('Created:', folder)}
      onNavigate={(folderId) => console.log('Navigate to:', folderId)}
    />
  );
}
```

### 3. Lista de Arquivos

**Características:**
- Exibição de arquivos com ícones por tipo
- Seleção múltipla
- Renomear arquivo
- Deletar arquivo
- Informações de tamanho e data

**Uso:**
```typescript
import { FileList } from '@/modules/files';

export function MyComponent() {
  return (
    <FileList
      onFileDeleted={(fileId) => console.log('Deleted:', fileId)}
      onFileRenamed={(fileId, newName) => console.log('Renamed:', newName)}
    />
  );
}
```

### 4. Progresso de Upload

**Características:**
- Exibição de múltiplos uploads simultâneos
- Status em tempo real
- Remoção de upload da fila
- Posicionamento fixo na tela

**Uso:**
```typescript
import { UploadProgress } from '@/modules/files';

export function MyComponent() {
  return <UploadProgress />;
}
```

## Arquitetura

### Tipos

Todos os tipos específicos do módulo estão em `src/modules/files/types/index.ts`:

- `UploadProgress`: Rastreamento de progresso de upload
- `FolderHierarchy`: Estrutura hierárquica de pastas
- `FileListItem`: Item de arquivo na lista
- `FileStoreState`: Estado da store Zustand

### Serviços

#### FileService (`src/modules/files/services/fileService.ts`)

Responsável por operações com arquivos:

```typescript
import { fileService } from '@/modules/files';

// Upload individual
await fileService.uploadFile({
  file: fileObject,
  folderId: 'folder-id',
  onProgress: (progress) => console.log(progress),
});

// Listar arquivos
await fileService.listFiles({
  folderId: 'folder-id',
  sortBy: 'name',
  sortOrder: 'asc',
});

// Renomear
await fileService.renameFile({
  fileId: 'file-id',
  newName: 'novo-nome.txt',
});

// Deletar
await fileService.deleteFile({ fileId: 'file-id' });
```

#### FolderService (`src/modules/files/services/folderService.ts`)

Responsável por operações com pastas:

```typescript
import { folderService } from '@/modules/files';

// Criar pasta
await folderService.createFolder({
  name: 'Nova Pasta',
  parentId: 'parent-id',
});

// Listar pastas filhas
await folderService.listChildFolders('parent-id');

// Obter hierarquia
await folderService.getFolderHierarchy('folder-id');

// Renomear
await folderService.renameFolder({
  folderId: 'folder-id',
  newName: 'Novo Nome',
});

// Deletar
await folderService.deleteFolder({
  folderId: 'folder-id',
  recursive: true,
});
```

### Hooks

#### useFileStore

Gerencia o estado global de arquivos e pastas:

```typescript
import { useFileStore } from '@/modules/files';

const {
  currentFolderId,
  files,
  folders,
  selectedItems,
  uploadProgress,
  setCurrentFolder,
  setFiles,
  toggleItemSelection,
} = useFileStore();
```

#### useUploadManager

Gerencia o progresso de uploads:

```typescript
import { useUploadManager } from '@/modules/files';

const {
  addUploadProgress,
  removeUpload,
  getAllUploads,
  hasActiveUploads,
} = useUploadManager();
```

#### useItemSelection

Gerencia seleção de itens:

```typescript
import { useItemSelection } from '@/modules/files';

const {
  selectedItems,
  toggleItemSelection,
  isSelected,
  hasSelection,
  selectionCount,
} = useItemSelection();
```

## Estado Atual (Mocked)

**Importante:** A implementação atual usa dados em memória (mock). Não há persistência em banco de dados ou integração com Google Drive.

### Dados Armazenados em Memória

- Arquivos: `Map<fileId, File>`
- Pastas: `Map<folderId, Folder>`
- Índices: `Map<parentId, childIds[]>`

### Limitações Atuais

- Dados são perdidos ao recarregar a página
- Sem autenticação real
- Sem integração com Google Drive
- Sem armazenamento real de arquivos
- Sem permissões granulares

## Próximas Sprints

### Sprint 2: Persistência e Backend

- [ ] Implementar API REST para upload
- [ ] Integração com banco de dados (Prisma)
- [ ] Autenticação real
- [ ] Validação no backend

### Sprint 3: Google Drive Integration

- [ ] Integração com Google Drive API
- [ ] Sincronização de arquivos
- [ ] Streaming de download
- [ ] Conversão de formatos

### Sprint 4: Compartilhamento

- [ ] Sistema de permissões
- [ ] Links públicos
- [ ] Compartilhamento com usuários
- [ ] Auditoria de acesso

### Sprint 5: Pesquisa e Organização

- [ ] Pesquisa avançada
- [ ] Tags e categorias
- [ ] Favoritos
- [ ] Histórico de versões

## Testando o Módulo

### Página de Demonstração

Acesse `/files` para ver a interface completa do módulo Files em ação.

### Testes Manuais

1. **Upload Individual:**
   - Clique na área de upload
   - Selecione um arquivo
   - Observe a barra de progresso

2. **Upload Múltiplo:**
   - Arraste múltiplos arquivos para a área
   - Observe o progresso de cada um

3. **Criar Pasta:**
   - Clique em "Nova Pasta"
   - Digite o nome
   - Clique em "Criar"

4. **Renomear:**
   - Clique no ícone de edição
   - Digite o novo nome
   - Clique em "Salvar"

5. **Deletar:**
   - Clique no ícone de lixeira
   - Confirme a exclusão

6. **Navegar:**
   - Clique em uma pasta para entrar
   - Use os breadcrumbs para voltar

## Estrutura de Pastas

```
src/modules/files/
├── components/
│   ├── UploadArea.tsx
│   ├── UploadProgress.tsx
│   ├── FolderManager.tsx
│   ├── FileList.tsx
│   └── index.ts
├── hooks/
│   ├── useFileStore.ts
│   └── index.ts
├── services/
│   ├── fileService.ts
│   ├── folderService.ts
│   └── index.ts
├── types/
│   └── index.ts
├── public.ts
└── index.ts
```

## Integração com Outros Módulos

O módulo Files segue o padrão de interface pública definido na arquitetura:

```typescript
// ✓ CORRETO: Importar apenas de public.ts
import {
  useFileStore,
  fileService,
  folderService,
  UploadArea,
} from '@/modules/files/public';

// ✗ ERRADO: Importar implementações internas
import { useFileStore } from '@/modules/files/hooks/useFileStore';
```

## Troubleshooting

### Upload não funciona
- Verifique se o `folderId` é válido
- Verifique o tamanho do arquivo
- Verifique o tipo MIME se `acceptedMimeTypes` foi especificado

### Pasta não aparece após criar
- Verifique se o `parentId` é válido
- Recarregue a página para sincronizar o estado

### Seleção não funciona
- Verifique se o `useFileStore` está sendo usado corretamente
- Verifique se o estado está sendo atualizado

## Contato e Suporte

Para dúvidas ou problemas com o módulo Files, consulte a documentação de arquitetura em `docs/guides/MODULE_INTEGRATION.md`.
