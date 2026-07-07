# Módulo Sharing - Documentação

## Visão Geral

O módulo **Sharing** fornece uma solução completa para compartilhamento de arquivos e pastas na plataforma Prospecção Ativa. Implementa um sistema de permissões granular, geração de links públicos e auditoria de compartilhamento.

## Funcionalidades Implementadas

### Compartilhamento com Usuários

**Características:**
- Compartilhar arquivos e pastas
- Controle de permissões (Visualizador, Editor, Proprietário)
- Adicionar múltiplos destinatários
- Mensagens personalizadas
- Revogação de acesso

**Uso:**
```typescript
import { ShareDialog } from '@/modules/sharing';

export function MyComponent() {
  return (
    <ShareDialog
      isOpen={true}
      itemId="file_id"
      itemType="file"
      itemName="Documento.pdf"
      onClose={() => {}}
    />
  );
}
```

### Gerenciamento de Permissões

**Características:**
- Visualizar permissões existentes
- Editar nível de acesso
- Remover acesso
- Histórico de alterações

**Uso:**
```typescript
import { PermissionsList } from '@/modules/sharing';

export function MyComponent() {
  return (
    <PermissionsList
      itemId="file_id"
      onPermissionUpdated={() => console.log('Atualizado')}
    />
  );
}
```

### Links Públicos

**Características:**
- Criar links públicos
- Definir nível de acesso
- Definir data de expiração
- Revogar links
- Copiar link para clipboard

**Uso:**
```typescript
import { PublicLinkManager } from '@/modules/sharing';

export function MyComponent() {
  return (
    <PublicLinkManager
      itemId="file_id"
      itemType="file"
      onLinkCreated={() => console.log('Link criado')}
    />
  );
}
```

## Arquitetura

### Tipos

Todos os tipos específicos do módulo estão em `src/modules/sharing/types/index.ts`:

- `PermissionLevel`: Níveis de permissão (viewer, editor, owner)
- `SharePermission`: Permissão de compartilhamento
- `PublicShareLink`: Link público
- `ShareInfo`: Informações completas de compartilhamento
- `ShareActivity`: Atividade de compartilhamento

### Serviços

#### SharingService (`src/modules/sharing/services/sharingService.ts`)

Responsável por operações de compartilhamento:

```typescript
import { sharingService } from '@/modules/sharing';

// Compartilhar item
await sharingService.shareItem({
  itemId: 'file_id',
  itemType: 'file',
  recipients: [{ email: 'user@example.com' }],
  level: 'viewer',
});

// Obter permissões
await sharingService.getItemPermissions('file_id');

// Atualizar permissão
await sharingService.updatePermission('permission_id', 'editor');

// Remover permissão
await sharingService.removePermission('permission_id');

// Criar link público
await sharingService.createPublicLink('file_id', 'file', 'viewer');

// Obter links públicos
await sharingService.getPublicLinks('file_id');

// Revogar link
await sharingService.revokePublicLink('link_id');

// Obter informações de compartilhamento
await sharingService.getShareInfo('file_id');

// Obter histórico
await sharingService.getShareHistory('file_id');

// Verificar permissão
await sharingService.checkPermission('file_id', 'user_id', 'user@example.com');
```

### Hooks

#### useShareStore

Gerencia o estado global de compartilhamento:

```typescript
import { useShareStore } from '@/modules/sharing';

const {
  shareInfo,
  permissions,
  publicLinks,
  shareHistory,
  setShareInfo,
  addPermission,
  removePermission,
} = useShareStore();
```

#### usePermissionManager

Gerencia permissões:

```typescript
import { usePermissionManager } from '@/modules/sharing';

const {
  permissions,
  hasPermission,
  getPermissionLevel,
  updatePermission,
} = usePermissionManager();
```

#### usePublicLinkManager

Gerencia links públicos:

```typescript
import { usePublicLinkManager } from '@/modules/sharing';

const {
  publicLinks,
  getActiveLinks,
  hasExpiredLinks,
} = usePublicLinkManager();
```

#### Outros Hooks

- `useShareInfo()`: Informações de compartilhamento
- `usePermissions()`: Lista de permissões
- `usePublicLinks()`: Lista de links públicos
- `useShareHistory()`: Histórico de compartilhamento

## Níveis de Permissão

| Nível | Descrição | Ações Permitidas |
|-------|-----------|-----------------|
| **Viewer** | Visualizador | Visualizar, Comentar |
| **Editor** | Editor | Visualizar, Editar, Comentar |
| **Owner** | Proprietário | Todas as ações |

## Estado Atual (Mocked)

**Importante:** A implementação atual usa dados em memória (mock). Não há persistência em banco de dados ou autenticação real.

### Dados Armazenados em Memória

- Permissões: `Map<permissionId, SharePermission>`
- Links públicos: `Map<linkId, PublicShareLink>`
- Histórico: `Map<activityId, ShareActivity>`

### Limitações Atuais

- Dados são perdidos ao recarregar a página
- Sem autenticação real de usuários
- Sem notificações por email
- Sem integração com sistema de usuários

## Próximas Sprints

### Sprint 3: Autenticação e Backend

- [ ] Integração com sistema de autenticação real
- [ ] Persistência em banco de dados
- [ ] Notificações por email
- [ ] Auditoria completa

### Sprint 4: Recursos Avançados

- [ ] Compartilhamento em cascata
- [ ] Permissões granulares
- [ ] Grupos de usuários
- [ ] Políticas de compartilhamento

### Sprint 5: Integração Google Drive

- [ ] Sincronização com Google Drive
- [ ] Permissões do Google Drive
- [ ] Comentários e revisões

## Testando o Módulo

### Página de Demonstração

Acesse `/sharing` para ver os componentes em ação.

### Testes Manuais

1. **Compartilhar com Usuário:**
   - Clique em "Compartilhar"
   - Adicione um email
   - Selecione nível de permissão
   - Clique em "Compartilhar"

2. **Editar Permissões:**
   - Na lista de permissões, clique no ícone de edição
   - Selecione novo nível
   - Clique em "Salvar"

3. **Remover Acesso:**
   - Na lista de permissões, clique no ícone de lixeira
   - Confirme a remoção

4. **Criar Link Público:**
   - Selecione nível de acesso
   - Clique em "Criar Link"
   - Clique no ícone de cópia para copiar o link

5. **Revogar Link:**
   - Na lista de links, clique no ícone de lixeira
   - Confirme a revogação

## Estrutura de Pastas

```
src/modules/sharing/
├── components/
│   ├── ShareDialog.tsx
│   ├── PermissionsList.tsx
│   ├── PublicLinkManager.tsx
│   └── index.ts
├── hooks/
│   ├── useShareStore.ts
│   └── index.ts
├── services/
│   ├── sharingService.ts
│   └── index.ts
├── types/
│   └── index.ts
├── public.ts
└── index.ts
```

## Integração com Outros Módulos

O módulo Sharing segue o padrão de interface pública:

```typescript
// ✓ CORRETO: Importar apenas de public.ts
import {
  ShareDialog,
  sharingService,
  useShareStore,
} from '@/modules/sharing/public';

// ✗ ERRADO: Importar implementações internas
import { useShareStore } from '@/modules/sharing/hooks/useShareStore';
```

## Exemplo de Integração com Files

```typescript
import { ShareDialog } from '@/modules/sharing';
import { useState } from 'react';

export function FileListItem({ file }) {
  const [showShareDialog, setShowShareDialog] = useState(false);

  return (
    <>
      <button onClick={() => setShowShareDialog(true)}>
        Compartilhar
      </button>

      <ShareDialog
        isOpen={showShareDialog}
        itemId={file.id}
        itemType="file"
        itemName={file.name}
        onClose={() => setShowShareDialog(false)}
      />
    </>
  );
}
```

## Troubleshooting

### Permissão não é atualizada
- Verifique se o `permissionId` é válido
- Verifique o console para mensagens de erro

### Link não é copiado
- Verifique se o navegador permite acesso ao clipboard
- Tente manualmente copiar o link

### Email não recebe notificação
- Notificações por email não estão implementadas nesta versão
- Será adicionado em sprints futuras

## Contato e Suporte

Para dúvidas ou problemas com o módulo Sharing, consulte a documentação de arquitetura em `docs/guides/MODULE_INTEGRATION.md`.
