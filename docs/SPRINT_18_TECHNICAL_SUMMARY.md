# Resumo Técnico da Sprint 18: Colaboração, Permissões e Sincronização

## 1. Introdução

Esta sprint focou na implementação de funcionalidades essenciais para colaboração e gerenciamento de permissões internas na plataforma "Prospecção Ativa". O objetivo principal foi permitir que múltiplos usuários compartilhem o mesmo armazenamento do Google Drive, mas com um controle de acesso granular e um sistema de histórico de atividades e notificações integrado à aplicação. As mudanças foram realizadas seguindo os princípios de arquitetura modular, SOLID e Clean Architecture, preservando a estrutura existente do projeto.

## 2. Atualizações do Schema do Banco de Dados (Prisma)

O `prisma/schema.prisma` foi atualizado para suportar as novas funcionalidades de auditoria e notificação, além de corrigir e refinar as relações existentes para permissões.

### 2.1. Modelo `Activity`

O modelo `Activity` foi estendido com um novo campo `type` para categorizar as atividades como `USER_ACTION` (ações diretas do usuário) ou `SYSTEM_NOTIFICATION` (notificações geradas pelo sistema). Isso permite uma filtragem e apresentação mais ricas no feed de atividades.

```prisma
model Activity {
  id        String    @id @default(cuid())
  action    String    // 'upload', 'download', 'delete', 'share', etc
  type      ActivityType @default(USER_ACTION)
  
  // Relations
  userId    String
  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  fileId    String?
  file      File?     @relation(fields: [fileId], references: [id], onDelete: SetNull)
  
  metadata  String?   @db.Text // JSON string for additional data
  timestamp DateTime  @default(now())

  @@index([userId])
  @@index([fileId])
  @@index([timestamp])
}

enum ActivityType {
  USER_ACTION
  SYSTEM_NOTIFICATION
}
```

### 2.2. Novo Modelo `Notification`

Um novo modelo `Notification` foi introduzido para gerenciar notificações internas do usuário. Este modelo permite armazenar mensagens, links associados e o status de leitura.

```prisma
model Notification {
  id        String    @id @default(cuid())
  userId    String
  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  message   String
  link      String?
  read      Boolean   @default(false)
  createdAt DateTime  @default(now())

  @@index([userId])
  @@index([createdAt])
}
```

### 2.3. Relações no Modelo `User`

O modelo `User` foi atualizado para incluir uma relação inversa com `Notification`, permitindo que cada usuário tenha múltiplas notificações associadas.

```prisma
model User {
  // ... campos existentes ...
  settings      UserSettings?
  notifications Notification[] // Nova relação
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@index([email])
}
```

### 2.4. Relações `File` e `Folder`

As relações entre `File` e `Folder` foram explicitamente nomeadas para resolver erros de validação do Prisma, garantindo a integridade referencial e clareza no schema.

```prisma
model File {
  // ... campos existentes ...
  folderId        String?
  folder          Folder?   @relation("FileToFolder", fields: [folderId], references: [id], onDelete: SetNull)
  // ...
}

model Folder {
  // ... campos existentes ...
  files     File[]    @relation("FileToFolder")
  // ...
}
```

## 3. Implementação do Backend

### 3.1. Módulo de Compartilhamento (`sharingService.ts`)

O serviço de compartilhamento (`src/modules/sharing/services/sharingService.ts`) foi refatorado para substituir a implementação mockada por uma lógica real baseada no Prisma. As principais mudanças incluem:

- **Integração com Prisma**: Todas as operações de `shareItem`, `getItemPermissions`, `updatePermission`, `removePermission`, `getShareInfo` e `checkPermission` agora interagem diretamente com o banco de dados via Prisma.
- **Compartilhamento Interno**: O foco é em compartilhar itens com usuários existentes na plataforma, identificados por `userId` ou `email`. Links públicos foram desativados conforme os requisitos da sprint.
- **Mapeamento de Permissões**: Funções `mapToPrismaLevel` e `mapFromPrismaLevel` foram criadas para converter entre os `PermissionLevel` do frontend (`viewer`, `editor`, `owner`) e os `PrismaPermissionLevel` do backend (`VIEW`, `EDIT`, `ADMIN`).
- **Registro de Atividades**: Cada ação de compartilhamento, atualização ou remoção de permissão agora gera um registro no modelo `Activity`.
- **Notificações**: Ao compartilhar um item, uma notificação é criada para o destinatário no modelo `Notification`.

### 3.2. Rotas de API de Compartilhamento

Novas rotas de API foram criadas para expor as funcionalidades do `sharingService`:

- `POST /api/sharing/share`: Permite compartilhar um arquivo com um usuário específico. Requer autenticação e verifica se o usuário atual tem permissão de `owner` ou `admin` sobre o item.
- `GET /api/sharing/[itemId]`: Retorna as informações de compartilhamento de um item, incluindo suas permissões. Requer que o usuário autenticado tenha pelo menos permissão de `view` sobre o item.
- `PATCH /api/sharing/[itemId]`: Atualiza o nível de permissão de um usuário para um item. Requer que o usuário autenticado seja `owner` ou `admin` do item.
- `DELETE /api/sharing/[itemId]`: Remove a permissão de um usuário para um item. Requer que o usuário autenticado seja `owner` ou `admin` do item.

### 3.3. Módulo de Auditoria e Notificações (`auditService.ts`)

Um novo serviço `AuditService` (`src/modules/dashboard/services/auditService.ts`) foi criado para gerenciar o histórico de atividades e notificações:

- `getRecentActivities(userId, limit)`: Busca as atividades mais recentes de um usuário no banco de dados.
- `getNotifications(userId)`: Busca todas as notificações de um usuário, ordenadas por data de criação.
- `markAsRead(notificationId)`: Marca uma notificação específica como lida.
- `markAllAsRead(userId)`: Marca todas as notificações de um usuário como lidas.

### 3.4. Rotas de API de Auditoria e Notificações

Novas rotas de API foram criadas para o `auditService`:

- `GET /api/dashboard/activities`: Retorna as atividades recentes do usuário autenticado.
- `GET /api/dashboard/notifications`: Retorna as notificações do usuário autenticado.
- `PATCH /api/dashboard/notifications`: Permite marcar uma notificação específica ou todas as notificações como lidas.

## 4. Integração no Frontend

### 4.1. Hook `useSharing.ts`

Um novo hook `useSharing` (`src/modules/sharing/hooks/useSharing.ts`) foi criado para abstrair a interação com as novas APIs de compartilhamento no frontend. Ele encapsula a lógica de `fetch` para as rotas de API e atualiza o estado global de compartilhamento via `useShareStore`.

### 4.2. `ShareDialog.tsx`

O componente `ShareDialog` (`src/modules/sharing/components/ShareDialog.tsx`) foi atualizado para utilizar o `useSharing` hook, removendo a dependência direta do `sharingService` mockado. A funcionalidade de links públicos foi removida da interface, conforme os requisitos.

### 4.3. `PermissionsList.tsx`

O componente `PermissionsList` (`src/modules/sharing/components/PermissionsList.tsx`) também foi refatorado para usar o `useSharing` hook para buscar, atualizar e remover permissões, garantindo que as ações do frontend reflitam as mudanças no backend.

### 4.4. Hook `useNotifications.ts`

Um novo hook `useNotifications` (`src/modules/dashboard/hooks/useNotifications.ts`) foi implementado para gerenciar o estado e a lógica de busca/atualização de notificações no frontend. Ele inclui funcionalidades para buscar notificações, marcar como lida e marcar todas como lidas, além de um polling para atualizações periódicas.

### 4.5. Componentes `NotificationCenter.tsx` e `ActivityFeed.tsx`

Dois novos componentes foram criados no módulo `dashboard`:

- `NotificationCenter.tsx`: Exibe um ícone de sino com contador de notificações não lidas e um dropdown com a lista de notificações, permitindo marcá-las como lidas individualmente ou em massa.
- `ActivityFeed.tsx`: Apresenta um feed das atividades recentes do usuário, utilizando ícones e rótulos para cada tipo de ação e formatando a data de forma amigável.

## 5. Testes Unitários

Foram criados testes unitários para os novos serviços de backend:

- `tests/unit/sharingService.test.ts`: Testa as funcionalidades de `checkPermission` e `shareItem` do `SharingService`, garantindo que as permissões sejam verificadas e as atividades/notificações sejam criadas corretamente.
- `tests/unit/auditService.test.ts`: Testa as funcionalidades de `getRecentActivities` e `markAsRead` do `AuditService`, verificando a formatação das atividades e a atualização do status de notificação.

## 6. Conclusão

A Sprint 18 implementou com sucesso as bases para a colaboração interna e o sistema de auditoria e notificações. O projeto agora possui um backend robusto para gerenciar permissões de arquivos e pastas, um sistema de registro de atividades e um mecanismo de notificação, todos integrados ao frontend de forma coesa. As próximas sprints poderão focar na expansão dessas funcionalidades e na melhoria da experiência do usuário com base nessas novas capacidades.
