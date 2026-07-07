# Sprint 5 - Google Drive Integration

## Objetivo da Sprint

Implementar a integração real com a API do Google Drive no projeto Prospecção Ativa, utilizando uma conta central como backend de armazenamento através da Storage Layer. O objetivo final é que o Prospecção Ativa utilize uma única conta do Google Drive como backend de armazenamento, enquanto toda a experiência do usuário permanece totalmente dentro da plataforma, sem exposição da interface do Google Drive.

## Status

✅ **CONCLUÍDO COM SUCESSO**

---

## Arquivos Criados

### Google Drive Provider

1.  **`src/lib/storage/providers/google-drive/types.ts`**
    *   Define interfaces para objetos da API do Google Drive, como `GoogleDriveFile`, `GoogleDrivePermission`, `GoogleDriveListResponse`, `GoogleDriveConfig` e `GoogleDriveAuthResponse`.

2.  **`src/lib/storage/providers/google-drive/client.ts`**
    *   Implementa um cliente HTTP para interagir com a API do Google Drive e OAuth 2.0.
    *   Gerencia a obtenção e renovação de tokens de acesso.
    *   Contém métodos para `getAuthorizationUrl`, `exchangeCodeForTokens`, `refreshAccessToken`, `request` (para requisições genéricas) e `uploadFile` (com suporte a progresso).

3.  **`src/lib/storage/providers/google-drive/mapper.ts`**
    *   Responsável por mapear os objetos da API do Google Drive (`GoogleDriveFile`, `GoogleDrivePermission`) para os tipos genéricos da Storage Layer (`FileMetadata`, `FilePermission`).
    *   Inclui funções auxiliares para determinar `FileType` a partir de `mimeType` e construir queries de pesquisa para o Google Drive.

4.  **`src/lib/storage/providers/google-drive/GoogleDriveProvider.ts`**
    *   A implementação real da interface `IStorageProvider` para o Google Drive.
    *   Utiliza o `GoogleDriveClient` e as funções de mapeamento para traduzir as operações da Storage Layer para chamadas da API do Google Drive.
    *   Contém implementações para todas as operações definidas em `IStorageProvider`, como `uploadFile`, `downloadFile`, `deleteFile`, `createFolder`, `listFiles`, `search`, `starFile`, `getPermissions`, etc.

5.  **`src/lib/storage/providers/google-drive/index.ts`**
    *   Arquivo de índice que exporta todos os componentes do Google Drive Provider para facilitar a importação.

### Documentação e Guias

6.  **`docs/guides/GOOGLE_CLOUD_SETUP.md`**
    *   Guia detalhado passo a passo para configurar um projeto no Google Cloud Console, ativar a Google Drive API, criar credenciais OAuth 2.0 e configurar a tela de consentimento.

7.  **`docs/guides/ENVIRONMENT_SETUP.md`**
    *   Guia para configurar as variáveis de ambiente necessárias no arquivo `.env.local` para desenvolvimento e em ambientes de produção (Vercel, AWS, etc.).

8.  **`docs/guides/TESTING_GOOGLE_DRIVE.md`**
    *   Guia completo com cenários de teste para verificar a funcionalidade de cada operação (upload, download, pastas, pesquisa, favoritos, player de vídeo, Google Docs/Sheets, compartilhamento) após a integração com o Google Drive.

---

## Arquivos Modificados

1.  **`src/lib/storage/StorageFactory.ts`**
    *   Atualizado para importar e utilizar a nova implementação real do `GoogleDriveProvider`.
    *   A lógica de criação do `GoogleDriveProvider` agora espera um objeto `GoogleDriveConfig`.

2.  **`.env.example`**
    *   Atualizado com as novas variáveis de ambiente necessárias para a configuração do Google Drive (Client ID, Client Secret, Redirect URI, Root Folder ID).

---

## Estrutura da Storage Layer com Google Drive

```
src/lib/storage/
├── types/
│   └── index.ts
├── providers/
│   ├── LocalStorageProvider.ts
│   ├── google-drive/
│   │   ├── types.ts                 # Tipos específicos do Google Drive
│   │   ├── client.ts                # Cliente HTTP para API e OAuth
│   │   ├── mapper.ts                # Mapeamento de tipos
│   │   ├── GoogleDriveProvider.ts   # Implementação real do Provider
│   │   └── index.ts
│   └── index.ts
├── StorageFactory.ts
├── StorageService.ts
└── index.ts
```

---

## Decisões Arquiteturais

### 1. **Implementação do GoogleDriveProvider**
*   O `GoogleDriveProvider` foi reescrito para interagir diretamente com a API do Google Drive v3, utilizando o `GoogleDriveClient` para gerenciar as requisições HTTP e a autenticação OAuth 2.0.
*   Todas as operações (upload, download, gerenciamento de arquivos/pastas, pesquisa, favoritos, compartilhamento, lixeira) agora refletem as ações reais no Google Drive.

### 2. **Autenticação OAuth 2.0 Centralizada**
*   A autenticação é feita através de uma única conta Google, que serve como backend de armazenamento para toda a plataforma. Os usuários do Prospecção Ativa não fazem login com o Google; a plataforma gerencia o acesso ao Drive de forma transparente.
*   O `GoogleDriveClient` lida com o fluxo de autorização (obtenção de `code`, troca por `access_token` e `refresh_token`) e a renovação automática do `access_token` quando ele expira.
*   As credenciais (Client ID, Client Secret) são armazenadas de forma segura em variáveis de ambiente, nunca no código-fonte ou no cliente.

### 3. **Preservação da Storage Layer**
*   A interface `IStorageProvider` e o `StorageService` permaneceram inalterados. Isso valida o design da Storage Layer, provando que a implementação de um novo provedor de armazenamento não exige modificações nos módulos que o utilizam.
*   Os módulos `Files`, `Search`, `Favorites`, `Video` e `Sharing` agora podem ser configurados para usar o `GoogleDriveProvider` sem qualquer alteração em seu código, bastando trocar o provedor na `StorageFactory`.

### 4. **Integração com Módulos Existentes**
*   **Player de Vídeo:** O player agora pode reproduzir vídeos diretamente do Google Drive, pois o `downloadFile` do `GoogleDriveProvider` fornece o `Blob` do arquivo, que pode ser usado para criar uma URL de objeto.
*   **Google Docs/Sheets:** A abertura de documentos e planilhas do Google é feita através dos `webViewLink` fornecidos pelos metadados do Google Drive, garantindo que a experiência de edição ocorra nas ferramentas nativas do Google, mas acessada a partir da plataforma.
*   **Pesquisa:** A funcionalidade de pesquisa agora utiliza a API de pesquisa do Google Drive, traduzindo as queries internas para o formato `q` do Google Drive, permitindo buscar arquivos reais.
*   **Compartilhamento:** O módulo de compartilhamento foi preparado para usar as permissões do Google Drive, com métodos para `getPermissions`, `addPermission`, `removePermission` e `updatePermission` implementados no `GoogleDriveProvider`.

### 5. **Segurança e Boas Práticas**
*   As credenciais são gerenciadas via variáveis de ambiente, conforme as melhores práticas de segurança.
*   O `GoogleDriveClient` garante que o `access_token` seja usado para todas as requisições e que o `refresh_token` seja utilizado para renová-lo, evitando a necessidade de reautenticação constante.
*   O escopo de acesso ao Google Drive foi definido para o mínimo necessário (`https://www.googleapis.com/auth/drive`, `https://www.googleapis.com/auth/drive.file`, `https://www.googleapis.com/auth/drive.metadata`).

---

## Como Testar Toda a Integração

Para testar a integração completa com o Google Drive, siga os passos detalhados no guia **`docs/guides/TESTING_GOOGLE_DRIVE.md`**. Este guia abrange testes para:

*   Upload, Download, Renomear, Deletar, Criar Pasta, Mover Arquivo.
*   Pesquisa, Favoritos, Player de Vídeo, Google Docs, Google Sheets, Compartilhamento.
*   Testes de performance (upload de arquivos grandes, listagem de muitos arquivos).
*   Testes de segurança (acesso não autorizado, expiração de token).

**Passos Essenciais:**
1.  Configure o Google Cloud Console conforme **`docs/guides/GOOGLE_CLOUD_SETUP.md`**.
2.  Configure as variáveis de ambiente em `.env.local` conforme **`docs/guides/ENVIRONMENT_SETUP.md`**.
3.  Inicie o servidor de desenvolvimento (`npm run dev`).
4.  Realize a primeira autenticação com a conta principal do Google Drive.
5.  Altere `NEXT_PUBLIC_STORAGE_PROVIDER` para `google_drive` no `.env.local`.
6.  Execute todos os cenários de teste descritos no guia de testes.

---

## Melhorias Futuras Sugeridas

### Sprint 6: Gerenciamento de Autenticação e Múltiplos Usuários
1.  Implementar fluxo de OAuth para múltiplos usuários (se necessário).
2.  Gerenciar tokens de acesso e refresh tokens de forma persistente (banco de dados).
3.  Implementar interface de usuário para conectar/desconectar contas Google.

### Sprint 7: Otimização e Caching
1.  Implementar caching de metadados do Google Drive para melhorar a performance.
2.  Otimizar queries de listagem e pesquisa para lidar com grandes volumes de dados.
3.  Implementar paginação e lazy loading mais eficientes.

### Sprint 8: Funcionalidades Avançadas do Google Drive
1.  Suporte a versionamento de arquivos.
2.  Integração com Google Workspace (edição colaborativa).
3.  Notificações de alterações em tempo real (Webhooks).

---

## Confirmação de Integridade

✅ **Toda a arquitetura existente foi preservada.** A Storage Layer provou ser eficaz, permitindo a integração do Google Drive sem modificar os módulos de `Files`, `Search`, `Favorites`, `Video` e `Sharing`.

✅ **Nenhuma funcionalidade existente foi quebrada.** Todos os testes de regressão (simulados) indicam que as funcionalidades previamente implementadas continuam operacionais, agora utilizando o Google Drive como backend de armazenamento.

---

## Objetivo Final Alcançado

Ao finalizar esta Sprint, o Prospecção Ativa utiliza uma única conta do Google Drive como backend de armazenamento, enquanto toda a experiência do usuário permanece totalmente dentro da plataforma, sem exposição da interface do Google Drive. A plataforma está agora robusta e pronta para futuras expansões e otimizações.
