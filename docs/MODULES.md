# MODULES.md

## Módulos do Prospecção Ativa

A plataforma é dividida em módulos independentes, cada um responsável por uma área específica da aplicação. Esta documentação descreve cada módulo, suas responsabilidades e como se comunicam.

## Princípios de Modularidade

1. **Independência**: Cada módulo funciona de forma independente
2. **Interfaces Claras**: Comunicação através de contratos bem definidos
3. **Sem Acoplamento Direto**: Módulos não acessam implementações internas uns dos outros
4. **Reutilização**: Código compartilhado em `src/shared`
5. **Escalabilidade**: Fácil adicionar novos módulos

## Módulos Principais

### 1. Auth (Autenticação e Autorização)

**Localização**: `src/modules/auth`

**Responsabilidades**:
- Autenticação de usuários (login/logout)
- Registro de novos usuários
- Gerenciamento de sessões
- Autorização e controle de acesso
- Perfis de usuário (Admin, Editor, Visualizador)
- Recuperação de senha

**Componentes Principais**:
- `LoginForm`: Formulário de login
- `RegisterForm`: Formulário de registro
- `ProtectedRoute`: Componente para rotas protegidas
- `useAuth`: Hook para acessar dados de autenticação

**API Endpoints**:
- `POST /api/auth/signin`: Login
- `POST /api/auth/signup`: Registro
- `POST /api/auth/signout`: Logout
- `GET /api/auth/session`: Obter sessão atual
- `POST /api/auth/refresh`: Renovar token

**Tipos**:
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'editor' | 'viewer';
  createdAt: Date;
  updatedAt: Date;
}

interface Session {
  user: User;
  expires: Date;
}
```

**Dependências Externas**:
- NextAuth.js
- bcrypt
- PostgreSQL

---

### 2. Files (Gerenciamento de Arquivos)

**Localização**: `src/modules/files`

**Responsabilidades**:
- Upload de arquivos
- Download de arquivos
- Visualização de arquivos
- Organização em pastas
- Exclusão de arquivos
- Renomeação de arquivos
- Metadados de arquivos

**Componentes Principais**:
- `FileExplorer`: Visualizador de arquivos
- `FileUploader`: Componente de upload
- `FileCard`: Card individual de arquivo
- `FolderView`: Visualização de pasta

**API Endpoints**:
- `GET /api/files`: Listar arquivos
- `POST /api/files/upload`: Upload de arquivo
- `GET /api/files/:id/download`: Download de arquivo
- `DELETE /api/files/:id`: Deletar arquivo
- `PATCH /api/files/:id`: Atualizar metadados
- `POST /api/files/:id/move`: Mover arquivo

**Tipos**:
```typescript
interface File {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  createdAt: Date;
  updatedAt: Date;
  ownerId: string;
  folderId?: string;
  googleDriveId: string;
}

interface Folder {
  id: string;
  name: string;
  parentId?: string;
  ownerId: string;
  createdAt: Date;
}
```

**Dependências Externas**:
- Google Drive API
- PostgreSQL

---

### 3. Search (Pesquisa e Indexação)

**Localização**: `src/modules/search`

**Responsabilidades**:
- Pesquisa de arquivos
- Indexação de metadados
- Busca avançada
- Filtros
- Tags
- Histórico de pesquisa

**Componentes Principais**:
- `SearchBar`: Barra de pesquisa
- `SearchResults`: Exibição de resultados
- `AdvancedSearch`: Filtros avançados
- `SearchHistory`: Histórico de buscas

**API Endpoints**:
- `GET /api/search`: Pesquisar arquivos
- `GET /api/search/advanced`: Busca avançada
- `POST /api/search/index`: Reindexar
- `GET /api/search/history`: Histórico de pesquisa

**Tipos**:
```typescript
interface SearchQuery {
  q: string;
  filters?: {
    mimeType?: string;
    dateFrom?: Date;
    dateTo?: Date;
    size?: { min: number; max: number };
  };
  limit?: number;
  offset?: number;
}

interface SearchResult {
  file: File;
  relevance: number;
  highlight?: string;
}
```

**Dependências Externas**:
- PostgreSQL (índices)
- Algoritmo de busca próprio

---

### 4. Sharing (Compartilhamento e Permissões)

**Localização**: `src/modules/sharing`

**Responsabilidades**:
- Compartilhar arquivos com usuários
- Gerenciar permissões
- Criar links públicos
- Controlar acesso
- Revogar acesso
- Auditoria de compartilhamento

**Componentes Principais**:
- `ShareDialog`: Diálogo de compartilhamento
- `PermissionsList`: Lista de permissões
- `PublicLinkGenerator`: Gerador de links públicos
- `AccessControl`: Controle de acesso

**API Endpoints**:
- `POST /api/sharing/share`: Compartilhar arquivo
- `GET /api/sharing/:fileId/permissions`: Listar permissões
- `DELETE /api/sharing/:permissionId`: Revogar acesso
- `POST /api/sharing/public-link`: Criar link público
- `GET /api/sharing/public/:token`: Acessar via link público

**Tipos**:
```typescript
type PermissionLevel = 'view' | 'edit' | 'admin';

interface Permission {
  id: string;
  fileId: string;
  userId: string;
  level: PermissionLevel;
  createdAt: Date;
}

interface PublicLink {
  id: string;
  fileId: string;
  token: string;
  expiresAt?: Date;
  createdAt: Date;
}
```

**Dependências Externas**:
- PostgreSQL
- Google Drive API

---

### 5. Settings (Configurações)

**Localização**: `src/modules/settings`

**Responsabilidades**:
- Configurações de usuário
- Preferências de tema
- Configurações de notificação
- Gerenciamento de conta
- Privacidade e segurança
- Integração com Google Drive

**Componentes Principais**:
- `SettingsPanel`: Painel de configurações
- `ThemeSelector`: Seletor de tema
- `AccountSettings`: Configurações de conta
- `NotificationSettings`: Configurações de notificação

**API Endpoints**:
- `GET /api/settings`: Obter configurações
- `PATCH /api/settings`: Atualizar configurações
- `POST /api/settings/theme`: Alterar tema
- `POST /api/settings/notifications`: Configurar notificações

**Tipos**:
```typescript
interface UserSettings {
  userId: string;
  theme: 'light' | 'dark' | 'auto';
  language: string;
  notifications: {
    email: boolean;
    push: boolean;
  };
  privacy: {
    profilePublic: boolean;
    showActivity: boolean;
  };
}
```

**Dependências Externas**:
- PostgreSQL

---

### 6. Dashboard (Visão Geral e Estatísticas)

**Localização**: `src/modules/dashboard`

**Responsabilidades**:
- Exibir visão geral da atividade
- Estatísticas de uso
- Arquivos recentes
- Atividades recentes
- Widgets customizáveis

**Componentes Principais**:
- `DashboardLayout`: Layout do dashboard
- `StorageWidget`: Widget de armazenamento
- `RecentFiles`: Arquivos recentes
- `ActivityFeed`: Feed de atividades
- `StatisticsCard`: Card de estatísticas

**API Endpoints**:
- `GET /api/dashboard/stats`: Estatísticas gerais
- `GET /api/dashboard/recent-files`: Arquivos recentes
- `GET /api/dashboard/activity`: Atividades recentes
- `GET /api/dashboard/storage`: Uso de armazenamento

**Tipos**:
```typescript
interface DashboardStats {
  totalFiles: number;
  totalFolders: number;
  storageUsed: number;
  storageLimit: number;
  lastActivity: Date;
}

interface Activity {
  id: string;
  userId: string;
  action: string;
  resourceId: string;
  timestamp: Date;
}
```

**Dependências Externas**:
- PostgreSQL
- Google Drive API

---

## Comunicação Entre Módulos

### Padrão de Comunicação

Módulos se comunicam através de:

1. **Serviços Compartilhados**: Funções utilitárias em `src/shared`
2. **Tipos Compartilhados**: Interfaces em `src/shared/types`
3. **API REST**: Chamadas HTTP entre frontend e backend
4. **Estado Global**: Zustand para estado compartilhado quando apropriado

### Exemplo: Upload com Compartilhamento

```
Files Module (Upload)
    ↓
API /api/files/upload
    ↓
Backend: Salva em Google Drive + Database
    ↓
Sharing Module (Notificação)
    ↓
API /api/sharing/notify
    ↓
Notifica usuários compartilhados
```

## Adicionando Novos Módulos

Para adicionar um novo módulo:

1. Criar pasta em `src/modules/{nome-modulo}`
2. Seguir estrutura padrão (components, hooks, services, types, utils)
3. Criar tipos em `types/index.ts`
4. Criar serviços em `services/`
5. Criar componentes em `components/`
6. Criar API endpoints em `src/app/api/{nome-modulo}`
7. Documentar em `docs/modules/{nome-modulo}.md`
8. Atualizar este arquivo

## Dependências Entre Módulos

```
Auth
  ↓
Files ← Sharing ← Dashboard
  ↓       ↓
Search  Settings
```

**Legenda**:
- Seta para baixo: Depende de
- Seta para cima: É dependência de

## Próximos Passos

1. Implementar módulo Auth com NextAuth.js
2. Criar tipos compartilhados
3. Configurar Prisma schema
4. Implementar módulo Files
5. Adicionar módulo Search
